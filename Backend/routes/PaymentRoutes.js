import express from "express";

import {
  createPaymentOrder,
  verifyPayment,
} from "../controllers/PaymentController.js";

import protect from "../middlewares/AuthMiddleware.js";

const router = express.Router();

router.use(protect);

router.post("/create-order", createPaymentOrder);

router.post("/verify", verifyPayment);

export default router;