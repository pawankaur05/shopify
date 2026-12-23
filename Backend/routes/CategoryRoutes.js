import express from "express";

import {
  getAllCategories,
  getCategoryById,
  addCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/CategoryController.js";

import protect from "../middlewares/AuthMiddleware.js";
import adminOnly from "../middlewares/AdminMiddleware.js";
import upload from "../middlewares/UploadMiddleware.js";

const router = express.Router();

// Public routes
router.get("/", getAllCategories);

router.get("/:id", getCategoryById);

// Admin routes
router.post(
  "/",
  protect,
  adminOnly,
  upload.single("image"),
  addCategory
);

router.put(
  "/:id",
  protect,
  adminOnly,
  upload.single("image"),
  updateCategory
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteCategory
);

export default router;