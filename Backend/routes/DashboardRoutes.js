import express from "express";

import {
  getDashboardStats,
} from "../controllers/DashboardController.js";

import protect from "../middlewares/AuthMiddleware.js";
import adminOnly from "../middlewares/AdminMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/", getDashboardStats);

export default router;