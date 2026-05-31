import { config } from "../config.js";

const API_BASE = "https://api.telegram.org/bot";

function getToken(): string {
  const token = config.telegram.botToken;
  if (!token) throw new Error("TELEGRAM_BOT_TOKEN not set");
  return token;
}

async function callTelegram(method: string, body: Record<string, any>): Promise<any> {
  const response = await fetch(`${API_BASE}${getToken()}/${method}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(body),
  });

  const data = await response.json();
  if (!data.ok) {
    console.error(`[telegram] ${method} failed:`, data.description);
    throw new Error(`Telegram API error: ${data.description}`);
  }
  return data.result;
}

export async function sendJobOffer(params: {
  chatId: string;
  testerName: string;
  studyName: string;
  orgName: string;
  estimatedDuration: string;
  studyId: string;
}): Promise<{ messageId: number }> {
  const text = [
    `🧪 *New Accessibility Test Available*`,
    ``,
    `*Study:* ${params.studyName}`,
    `*Organization:* ${params.orgName}`,
    `*Estimated Duration:* ${params.estimatedDuration}`,
    ``,
    `Hi ${params.testerName}! Your profile matches this study. Would you like to participate?`,
    ``,
    `_Contributing to SDG 10: Reduced Inequalities_`,
  ].join("\n");

  const result = await callTelegram("sendMessage", {
    chat_id: params.chatId,
    text,
    parse_mode: "Markdown",
    reply_markup: {
      inline_keyboard: [
        [
          { text: "✅ Accept", callback_data: `accept:${params.studyId}` },
          { text: "❌ Decline", callback_data: `decline:${params.studyId}` },
        ],
      ],
    },
  });

  return { messageId: result.message_id };
}

export async function sendSessionLink(params: {
  chatId: string;
  sessionId: string;
  studyName: string;
}): Promise<void> {
  const sessionUrl = `${config.appUrl}/tester/session/${params.sessionId}`;

  await callTelegram("sendMessage", {
    chat_id: params.chatId,
    text: [
      `🎯 *You've been assigned to: ${params.studyName}*`,
      ``,
      `Click below to start your testing session:`,
      `[Open Session](${sessionUrl})`,
      ``,
      `Take your time — there are no wrong answers.`,
    ].join("\n"),
    parse_mode: "Markdown",
  });
}

export async function sendCompletionNotice(params: {
  chatId: string;
  studyName?: string;
}): Promise<void> {
  await callTelegram("sendMessage", {
    chat_id: params.chatId,
    text: [
      `✅ *Session Complete!*`,
      params.studyName ? `\nStudy: ${params.studyName}` : "",
      ``,
      `Thank you for your contribution to making the web more accessible.`,
      `Your report is being generated — we'll notify you when it's ready.`,
      ``,
      `_SDG 8: Decent Work and Economic Growth_`,
    ].join("\n"),
    parse_mode: "Markdown",
  });
}

export async function answerCallbackQuery(
  callbackQueryId: string,
  text?: string
): Promise<void> {
  await callTelegram("answerCallbackQuery", {
    callback_query_id: callbackQueryId,
    text: text || "Got it!",
  });
}

export async function sendTextMessage(
  chatId: string,
  text: string
): Promise<void> {
  await callTelegram("sendMessage", {
    chat_id: chatId,
    text,
    parse_mode: "Markdown",
  });
}

export async function setWebhook(webhookUrl: string): Promise<void> {
  await callTelegram("setWebhook", {
    url: webhookUrl,
    allowed_updates: ["message", "callback_query"],
  });
  console.log(`[telegram] Webhook set to: ${webhookUrl}`);
}
