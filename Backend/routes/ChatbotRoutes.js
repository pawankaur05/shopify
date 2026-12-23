import express from "express";

import {
  handleChatbotMessage,
} from "../controllers/ChatbotController.js";

import optionalAuth from "../middlewares/OptionalAuthMiddleware.js";

const router = express.Router();

router.post("/", optionalAuth, handleChatbotMessage);

export default router;