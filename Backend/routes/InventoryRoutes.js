import express from "express";

import {
  getInventory,
  getLowStockProducts,
  updateInventoryStock,
} from "../controllers/InventoryController.js";

import protect from "../middlewares/AuthMiddleware.js";
import adminOnly from "../middlewares/AdminMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/", getInventory);

router.get("/low-stock", getLowStockProducts);

router.put("/:id", updateInventoryStock);

export default router;