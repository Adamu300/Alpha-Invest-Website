import { Router, type IRouter } from "express";
import { runDailyAccrual } from "../lib/profitAccrual";
import { requireAdmin, requireAuth } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router: IRouter = Router();

// Manual trigger for the daily profit accrual job, restricted to admins.
// Idempotent, so it's safe to click more than once — see profitAccrual.ts.
router.post("/investments/run-accrual", requireAuth, requireAdmin, async (_req, res) => {
  try {
    const result = await runDailyAccrual();
    res.json(result);
  } catch (err) {
    logger.error({ err }, "Manual accrual run failed");
    res.status(500).json({ error: "Accrual run failed." });
  }
});

export default router;
