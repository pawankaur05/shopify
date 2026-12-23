import express from "express";

import {
  getAddresses,
  addAddress,
  updateAddress,
  deleteAddress,
} from "../controllers/AddressController.js";

import protect from "../middlewares/AuthMiddleware.js";
import validate from "../middlewares/ValidateMiddleware.js";
import validateAddress from "../validators/AddressValidator.js";

const router = express.Router();

// Get all addresses of logged-in user
router.get("/", protect, getAddresses);

// Add a new address
router.post("/", protect, validate(validateAddress), addAddress);

// Update an existing address
router.put("/:id", protect, validate(validateAddress), updateAddress);

// Delete an address
router.delete("/:id", protect, deleteAddress);

export default router;