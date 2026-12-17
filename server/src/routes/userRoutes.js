import { Router } from "express";
import {
  getSavedStories,
  saveStory,
  unsaveStory,
} from "../controllers/userController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/saved-stories", protect, getSavedStories);
router.post("/saved-stories/:storyId", protect, saveStory);
router.delete("/saved-stories/:storyId", protect, unsaveStory);

export default router;
