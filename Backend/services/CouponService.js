import Coupon from "../models/Coupon.js";

// Validate Coupon
export const validateCouponService = async (code, orderAmount) => {
  const coupon = await Coupon.findOne({
    code: code.toUpperCase(),
    isActive: true,
  });

  if (!coupon) {
    throw new Error("Invalid coupon code");
  }

  // Check expiry
  if (coupon.expiryDate && coupon.expiryDate < new Date()) {
    throw new Error("Coupon has expired");
  }

  // Check usage limit
  if (
    coupon.usageLimit > 0 &&
    coupon.usedCount >= coupon.usageLimit
  ) {
    throw new Error("Coupon usage limit reached");
  }

  // Check minimum order amount
  if (orderAmount < coupon.minimumOrderAmount) {
    throw new Error(
      `Minimum order amount is ${coupon.minimumOrderAmount}`
    );
  }

  let discount = 0;

  // Percentage discount
  if (coupon.discountType === "percentage") {
    discount =
      (orderAmount * coupon.discountValue) / 100;

    if (coupon.maximumDiscount > 0) {
      discount = Math.min(
        discount,
        coupon.maximumDiscount
      );
    }
  }

  // Fixed discount
  else {
    discount = coupon.discountValue;
  }

  // Discount cannot exceed order amount
  discount = Math.min(discount, orderAmount);

  return {
    coupon,
    discount,
    finalAmount: orderAmount - discount,
  };
};