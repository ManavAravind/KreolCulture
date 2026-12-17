import { Router } from "express";
import mongoose from "mongoose";

const router = Router();

const READY_STATE_LABELS = {
  0: "disconnected",
  1: "connected",
  2: "connecting",
  3: "disconnecting",
};

/**
 * GET /api/health
 * Reports API readiness and the current Mongoose connection state.
 */
router.get("/", (_req, res) => {
  const dbState =
    READY_STATE_LABELS[mongoose.connection.readyState] || "disconnected";

  res.status(200).json({
    status: "ok",
    app: "KreolCulture API",
    dbState,
    timestamp: new Date().toISOString(),
  });
});

export default router;
