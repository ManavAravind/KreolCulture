import { Router } from "express";
import { getAdminStats } from "../controllers/adminController.js";
import { protect, requireEditor } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/stats", protect, requireEditor, getAdminStats);

export default router;
