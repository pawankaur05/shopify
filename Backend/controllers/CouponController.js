import Coupon from "../models/Coupon.js";

// Get Active Coupons
// Get All Coupons (Admin)

// Get Active Coupons (Customer)
export const getCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find({
      isActive: true,
      expiryDate: { $gt: new Date() },
    }).sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: coupons.length,
      coupons,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch available coupons.",
      error: error.message,
    });
  }
};


export const getAllCoupons = async (req, res) => {
  try {
    const coupons = await Coupon.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: coupons.length,
      coupons,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch all coupons.",
      error: error.message,
    });
  }
};

// Validate Coupon
export const validateCoupon = async (req, res) => {
  try {
    const { code, orderAmount } = req.body;

    if (!code || orderAmount === undefined) {
      return res.status(400).json({
        message: "Coupon code and order amount are required.",
      });
    }

    const amount = Number(orderAmount);

    if (!Number.isFinite(amount) || amount < 0) {
      return res.status(400).json({
        message: "Invalid order amount.",
      });
    }

    const coupon = await Coupon.findOne({
      code: code.trim().toUpperCase(),
      isActive: true,
    });

    if (!coupon) {
      return res.status(404).json({
        message: "Invalid coupon code.",
      });
    }

    if (coupon.expiryDate <= new Date()) {
      return res.status(400).json({
        message: "Coupon has expired.",
      });
    }

    if (coupon.usedCount >= coupon.usageLimit) {
      return res.status(400).json({
        message: "Coupon usage limit reached.",
      });
    }

    if (amount < coupon.minimumOrderAmount) {
      return res.status(400).json({
        message: `Minimum order amount is ₹${coupon.minimumOrderAmount}.`,
      });
    }

    let discount = 0;

    if (coupon.discountType === "percentage") {
      discount = (amount * coupon.discountValue) / 100;

      if (coupon.maximumDiscount > 0) {
        discount = Math.min(discount, coupon.maximumDiscount);
      }
    } else {
      discount = coupon.discountValue;
    }

    discount = Math.min(discount, amount);

    res.status(200).json({
      message: "Coupon applied successfully.",
      couponCode: coupon.code,
      discount,
      finalAmount: amount - discount,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to validate coupon.",
      error: error.message,
    });
  }
};

// Create Coupon
export const createCoupon = async (req, res) => {
  try {
    const {
      code,
      description,
      discountType,
      discountValue,
      minimumOrderAmount,
      maximumDiscount,
      expiryDate,
      usageLimit,
    } = req.body;

    if (
      !code ||
      !discountType ||
      discountValue === undefined ||
      !expiryDate
    ) {
      return res.status(400).json({
        message: "Please provide all required coupon details.",
      });
    }

    if (
      !["percentage", "fixed"].includes(discountType) ||
      !Number.isFinite(Number(discountValue)) ||
      Number(discountValue) <= 0
    ) {
      return res.status(400).json({
        message: "Invalid coupon discount details.",
      });
    }

    if (
      discountType === "percentage" &&
      Number(discountValue) > 100
    ) {
      return res.status(400).json({
        message: "Percentage discount cannot exceed 100.",
      });
    }

    const coupon = await Coupon.create({
      code: code.trim().toUpperCase(),
      description,
      discountType,
      discountValue: Number(discountValue),
      minimumOrderAmount: Number(minimumOrderAmount || 0),
      maximumDiscount: Number(maximumDiscount || 0),
      expiryDate,
      usageLimit: Number(usageLimit || 100),
    });

    res.status(201).json({
      message: "Coupon created successfully.",
      coupon,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        message: "Coupon code already exists.",
      });
    }

    res.status(500).json({
      message: "Unable to create coupon.",
      error: error.message,
    });
  }
};

// Update Coupon
export const updateCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findById(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        message: "Coupon not found.",
      });
    }

    const allowedFields = [
      "description",
      "discountType",
      "discountValue",
      "minimumOrderAmount",
      "maximumDiscount",
      "expiryDate",
      "usageLimit",
      "isActive",
    ];

    for (const field of allowedFields) {
      if (req.body[field] !== undefined) {
        coupon[field] = req.body[field];
      }
    }

    if (req.body.code !== undefined) {
      coupon.code = req.body.code.trim().toUpperCase();
    }

    await coupon.save();

    res.status(200).json({
      message: "Coupon updated successfully.",
      coupon,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to update coupon.",
      error: error.message,
    });
  }
};

// Delete Coupon
export const deleteCoupon = async (req, res) => {
  try {
    const coupon = await Coupon.findByIdAndDelete(req.params.id);

    if (!coupon) {
      return res.status(404).json({
        message: "Coupon not found.",
      });
    }

    res.status(200).json({
      message: "Coupon deleted successfully.",
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to delete coupon.",
      error: error.message,
    });
  }
};