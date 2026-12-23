import express from "express";

import {
  getProductReviews,
  addReview,
  deleteReview,
  getAllReviews,
} from "../controllers/ReviewController.js";

import protect from "../middlewares/AuthMiddleware.js";
import adminOnly from "../middlewares/AdminMiddleware.js";

const router = express.Router();

// Admin: Get All Reviews
router.get("/admin/all", protect, adminOnly, getAllReviews);

// Public: Get Product Reviews
router.get("/:productId", getProductReviews);

// Protected: Add Review
router.post("/:productId", protect, addReview);

// Protected: Delete Review
router.delete("/:id", protect, deleteReview);

export default router;