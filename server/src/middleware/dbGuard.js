import mongoose from "mongoose";

/**
 * Blocks API data routes with HTTP 503 when MongoDB is not connected.
 * Not applied to /api/health so server readiness can always be probed.
 */
export const requireDbConnection = (_req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({
      message: "Database is not connected. Configure MONGO_URI in server/.env.",
    });
  }
  return next();
};
