import express from "express";

import {
  getAllProducts,
  getProductById,
  addProduct,
  updateProduct,
  deleteProduct,
} from "../controllers/ProductController.js";

import protect from "../middlewares/AuthMiddleware.js";
import adminOnly from "../middlewares/AdminMiddleware.js";
import upload from "../middlewares/UploadMiddleware.js";
import { searchProducts } from "../controllers/ProductController.js";
import validate from "../middlewares/ValidateMiddleware.js";
import validateProduct from "../validators/ProductValidator.js";

const router = express.Router();

// Public routes
router.get("/", getAllProducts);
router.get("/search", searchProducts);
router.get("/:id", getProductById);


// Admin routes
router.post(
  "/",
  protect,
  adminOnly,
  upload.single("image"),
  validate(validateProduct),
  addProduct
);

router.put(
  "/:id",
  protect,
  adminOnly,
  upload.single("image"),
  validate(validateProduct),
  updateProduct
);

router.delete(
  "/:id",
  protect,
  adminOnly,
  deleteProduct
);

export default router;