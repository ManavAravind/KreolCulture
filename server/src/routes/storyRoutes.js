import { Router } from "express";
import {
  createStory,
  deleteStory,
  getAdminStories,
  getAdminStoryById,
  getPublishedStories,
  getStoryBySlug,
  getStoryCategories,
  shareStory,
  updateStory,
  updateStoryStatus,
} from "../controllers/storyController.js";
import {
  optionalProtect,
  protect,
  requireEditor,
} from "../middleware/authMiddleware.js";

const router = Router();

// Static & admin routes must be registered before dynamic /:slug routes
router.get("/categories", getStoryCategories);
router.get("/admin/all", protect, requireEditor, getAdminStories);
router.get("/admin/:id", protect, requireEditor, getAdminStoryById);

router.get("/", getPublishedStories);
router.post("/", protect, requireEditor, createStory);
router.put("/:id", protect, requireEditor, updateStory);
router.patch("/:id/status", protect, requireEditor, updateStoryStatus);
router.delete("/:id", protect, requireEditor, deleteStory);

router.post("/:slug/share", shareStory);
router.get("/:slug", optionalProtect, getStoryBySlug);

export default router;
