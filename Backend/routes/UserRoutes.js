import express from "express";

import {
  getAllUsers,
  getUserById,
  updateUserStatus,
  deleteUser,
} from "../controllers/UserController.js";

import protect from "../middlewares/AuthMiddleware.js";
import adminOnly from "../middlewares/AdminMiddleware.js";

const router = express.Router();

router.use(protect, adminOnly);

router.get("/", getAllUsers);

router.get("/:id", getUserById);

router.patch("/:id/status", updateUserStatus);

router.delete("/:id", deleteUser);

export default router;