import express from "express";

import {
  getWishlist,
  addToWishlist,
  removeFromWishlist,
  clearWishlist,
} from "../controllers/WishlistController.js";

import protect from "../middlewares/AuthMiddleware.js";

const router = express.Router();

router.use(protect);

router.get("/", (req, res, next) => {
  console.log("Wishlist GET route reached");
  next();
}, protect, getWishlist);

router.post("/", addToWishlist);

// Keep this before /:productId
router.delete("/clear", clearWishlist);

router.delete("/:productId", removeFromWishlist);

export default router;