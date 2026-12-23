import express from "express";

import {
  getCoupons,
  getAllCoupons,
  validateCoupon,
  createCoupon,
  updateCoupon,
  deleteCoupon,
} from "../controllers/CouponController.js";

import protect from "../middlewares/AuthMiddleware.js";
import adminOnly from "../middlewares/AdminMiddleware.js";

const router = express.Router();

// Customer: Get available coupons
router.get("/", getCoupons);

// Admin: Get all coupons
router.get("/admin/all", protect, adminOnly, getAllCoupons);

// Customer: Validate coupon
router.post("/validate", protect, validateCoupon);

// Admin: Create coupon
router.post("/", protect, adminOnly, createCoupon);

// Admin: Update coupon
router.put("/:id", protect, adminOnly, updateCoupon);

// Admin: Delete coupon
router.delete("/:id", protect, adminOnly, deleteCoupon);

export default router;