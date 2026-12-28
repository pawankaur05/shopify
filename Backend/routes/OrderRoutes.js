import express from "express";

import {
  createCODOrder,
  getMyOrders,
  getOrderById,
  cancelOrder,
  getAllOrders,
  markCODPaymentAsPaid,
  updateOrderStatus,
} from "../controllers/OrderController.js";

import protect from "../middlewares/AuthMiddleware.js";
import adminOnly from "../middlewares/AdminMiddleware.js";

const router = express.Router();

// Admin routes
router.get("/admin/all", protect, adminOnly, getAllOrders);
router.patch("/admin/:id/status", protect, adminOnly, updateOrderStatus);

// Customer routes
router.post("/cod", protect, createCODOrder);
router.get("/my-orders", protect, getMyOrders);
router.get("/:id", protect, getOrderById);
router.patch("/:id/cancel", protect, cancelOrder);
router.patch(
  "/admin/:id/payment",
  protect,
  adminOnly,
  markCODPaymentAsPaid
);

export default router;