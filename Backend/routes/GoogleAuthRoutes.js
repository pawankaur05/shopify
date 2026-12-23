import express from "express";

import {
  googleLogin,
} from "../controllers/GoogleAuthController.js";

import { authLimiter } from "../middlewares/RateLimitMiddleware.js";

const router = express.Router();

router.post("/google", authLimiter, googleLogin);

export default router;