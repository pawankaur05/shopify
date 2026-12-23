import express from "express";

import {
  getAllOrders,
  updateOrderStatus,
} from "../controllers/AdminController.js";

import protect from "../middlewares/AuthMiddleware.js";
import adminOnly from "../middlewares/AdminMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/orders", getAllOrders);

router.patch("/orders/:id/status", updateOrderStatus);

export default router;