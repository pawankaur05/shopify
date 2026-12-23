import express from "express";

import {
  getCart,
  addToCart,
  updateCartItem,
  removeFromCart,
  clearCart,
} from "../controllers/CartController.js";

import protect from "../middlewares/AuthMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", getCart);

router.post("/", addToCart);

router.put("/:itemId", updateCartItem);

router.delete("/:itemId", removeFromCart);

router.delete("/", clearCart);

export default router;