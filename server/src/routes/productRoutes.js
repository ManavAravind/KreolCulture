import { Router } from "express";
import {
  createProduct,
  deleteProduct,
  getAdminProducts,
  getProductBySlug,
  getProducts,
  updateProduct,
} from "../controllers/productController.js";
import { protect, requireEditor } from "../middleware/authMiddleware.js";

const router = Router();

// Admin route must be registered before dynamic /:slug route
router.get("/admin/all", protect, requireEditor, getAdminProducts);

router.get("/", getProducts);
router.post("/", protect, requireEditor, createProduct);
router.put("/:id", protect, requireEditor, updateProduct);
router.delete("/:id", protect, requireEditor, deleteProduct);
router.get("/:slug", getProductBySlug);

export default router;
