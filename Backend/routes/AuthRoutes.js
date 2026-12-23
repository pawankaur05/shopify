import express from "express";

import {
  registerUser,
  loginUser,
  getMe,
} from "../controllers/AuthController.js";

import  protect  from "../middlewares/AuthMiddleware.js";

import  validate  from "../middlewares/ValidateMiddleware.js";

import {
  validateRegister,
  validateLogin,
} from "../validators/AuthValidator.js";

import { authLimiter } from "../middlewares/RateLimitMiddleware.js";

const router = express.Router();

// Register user
router.post(
  "/register",
  authLimiter,
  validate(validateRegister),   //not called here
  registerUser
);

// Login user
router.post(
  "/login",
  authLimiter,
  validate(validateLogin),
  loginUser
);

// Get logged-in user's profile
router.get(
  "/me",
  protect,
  getMe
);

export default router;