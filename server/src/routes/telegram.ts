import { Router, Request, Response } from "express";
import { prisma } from "../db.js";
import { authenticate } from "../middleware/auth.js";
import {
  sendJobOffer,
  sendSessionLink,
  sendCompletionNotice,
  answerCallbackQuery,
  sendTextMessage,
  setWebhook,
} from "../lib/telegram.js";
import { config } from "../config.js";

const router = Router();

// POST /api/telegram/webhook — called by Telegram (no auth)
router.post("/webhook", async (req: Request, res: Response) => {
  try {
    const update = req.body;

    // Handle /start command — links Telegram to user account
    if (update.message?.text?.startsWith("/start ")) {
      const userId = update.message.text.split(" ")[1];
      const chatId = String(update.message.chat.id);

      if (userId) {
        const profile = await prisma.testerProfile.findUnique({
          where: { userId },
        });

        if (profile) {
          await prisma.testerProfile.update({
            where: { userId },
            data: { telegramChatId: chatId, telegramLinked: true },
          });

          await sendTextMessage(
            chatId,
            "✅ *Telegram linked!*\n\nYou'll receive job offers and session updates here.\n\n_Welcome to OpenClaw — making the web accessible together._"
          );
        } else {
          await sendTextMessage(chatId, "❌ Account not found. Please sign up first at the web app.");
        }
      }
    }

    // Handle callback queries (Accept/Decline buttons)
    if (update.callback_query) {
      const callbackData = update.callback_query.data || "";
      const chatId = String(update.callback_query.message?.chat?.id);
      const callbackQueryId = update.callback_query.id;

      if (callbackData.startsWith("accept:")) {
        const studyId = callbackData.replace("accept:", "");

        // Find the tester by chatId
        const profile = await prisma.testerProfile.findFirst({
          where: { telegramChatId: chatId },
          include: { user: true },
        });

        if (!profile) {
          await answerCallbackQuery(callbackQueryId, "Account not found");
          res.sendStatus(200);
          return;
        }

        // Check if already assigned
        const existing = await prisma.assignment.findUnique({
          where: {
            studyId_testerId: { studyId, testerId: profile.userId },
          },
        });

        if (existing) {
          await answerCallbackQuery(callbackQueryId, "Already accepted!");
          res.sendStatus(200);
          return;
        }

        // Create assignment + session
        await prisma.assignment.create({
          data: { studyId, testerId: profile.userId },
        });

        const session = await prisma.session.create({
          data: { studyId, testerId: profile.userId },
        });

        // Update notification record
        await prisma.jobNotification.updateMany({
          where: { studyId, testerId: profile.userId },
          data: { status: "accepted", sessionId: session.id, respondedAt: new Date() },
        });

        await answerCallbackQuery(callbackQueryId, "Accepted! Session link incoming...");

        // Send session link
        const study = await prisma.study.findUnique({ where: { id: studyId } });
        await sendSessionLink({
          chatId,
          sessionId: session.id,
          studyName: study?.name || "Accessibility Test",
        });
      }

      if (callbackData.startsWith("decline:")) {
        const studyId = callbackData.replace("decline:", "");
        const profile = await prisma.testerProfile.findFirst({
          where: { telegramChatId: chatId },
        });

        if (profile) {
          await prisma.jobNotification.updateMany({
            where: { studyId, testerId: profile.userId },
            data: { status: "declined", respondedAt: new Date() },
          });
        }

        await answerCallbackQuery(callbackQueryId, "No problem — declined.");
        await sendTextMessage(chatId, "No worries! We'll notify you about future studies that match your profile. 🙂");
      }
    }

    res.sendStatus(200);
  } catch (error) {
    console.error("[telegram] Webhook error:", error);
    res.sendStatus(200); // Always return 200 to Telegram
  }
});

// POST /api/telegram/setup — register webhook URL (auth required)
router.post("/setup", authenticate, async (req: Request, res: Response) => {
  try {
    const webhookUrl = req.body.webhookUrl || config.telegram.webhookUrl;
    if (!webhookUrl) {
      res.status(400).json({ error: "webhookUrl required" });
      return;
    }
    await setWebhook(webhookUrl);
    res.json({ success: true, webhookUrl });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// POST /api/telegram/send-job — manually send job offer (auth required)
router.post("/send-job", authenticate, async (req: Request, res: Response) => {
  try {
    const { studyId } = req.body;
    if (!studyId) {
      res.status(400).json({ error: "studyId required" });
      return;
    }

    const study = await prisma.study.findUnique({
      where: { id: studyId },
      include: { org: true },
    });
    if (!study) {
      res.status(404).json({ error: "Study not found" });
      return;
    }

    // Find all linked testers
    const testers = await prisma.testerProfile.findMany({
      where: { telegramLinked: true, telegramChatId: { not: null } },
      include: { user: true },
    });

    let sent = 0;
    for (const tester of testers) {
      // Skip if already notified
      const existing = await prisma.jobNotification.findFirst({
        where: { studyId, testerId: tester.userId },
      });
      if (existing) continue;

      try {
        const { messageId } = await sendJobOffer({
          chatId: tester.telegramChatId!,
          testerName: tester.user.name,
          studyName: study.name,
          orgName: study.org?.name || "Unknown",
          estimatedDuration: study.timeEstimate || "~30 min",
          studyId,
        });

        await prisma.jobNotification.create({
          data: {
            studyId,
            testerId: tester.userId,
            messageId: String(messageId),
          },
        });
        sent++;
      } catch (err) {
        console.error(`[telegram] Failed to send to ${tester.userId}:`, err);
      }
    }

    res.json({ success: true, sent, total: testers.length });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

// GET /api/telegram/status — check if current user has Telegram linked
router.get("/status", authenticate, async (req: Request, res: Response) => {
  try {
    const profile = await prisma.testerProfile.findUnique({
      where: { userId: (req as any).user.userId },
    });
    res.json({
      linked: profile?.telegramLinked || false,
      chatId: profile?.telegramChatId ? "***" : null,
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
});

export default router;
