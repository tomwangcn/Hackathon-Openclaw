import { Router } from "express";
import { authenticate, requireRole } from "../middleware/auth.js";
import { marketplaceService } from "../services/marketplace.js";
import type { AuthRequest } from "../types.js";

const router = Router();
router.use(authenticate);

router.get("/", async (req: AuthRequest, res, next) => {
  try {
    const deviceType = typeof req.query.deviceType === "string" ? req.query.deviceType : undefined;
    const language = typeof req.query.language === "string" ? req.query.language : undefined;
    const studies = await marketplaceService.listPublished({ deviceType, language });
    res.json(studies);
  } catch (err) { next(err); }
});

router.post("/:studyId/accept", requireRole("tester"), async (req: AuthRequest, res, next) => {
  try {
    const result = await marketplaceService.acceptStudy(req.params.studyId as string, req.user!.userId);
    res.status(201).json(result);
  } catch (err) { next(err); }
});

router.post("/:studyId/withdraw", requireRole("tester"), async (req: AuthRequest, res, next) => {
  try {
    const result = await marketplaceService.withdraw(req.params.studyId as string, req.user!.userId);
    res.json(result);
  } catch (err) { next(err); }
});

export default router;
