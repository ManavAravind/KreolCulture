import { Router } from "express";
import {
  deleteContactMessage,
  getContactMessages,
  submitContactMessage,
  updateContactStatus,
} from "../controllers/contactController.js";
import { protect, requireEditor } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/", submitContactMessage);
router.get("/", protect, requireEditor, getContactMessages);
router.patch("/:id/status", protect, requireEditor, updateContactStatus);
router.delete("/:id", protect, requireEditor, deleteContactMessage);

export default router;
