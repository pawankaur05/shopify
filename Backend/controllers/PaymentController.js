
import Razorpay from "razorpay";
import crypto from "crypto";
import mongoose from "mongoose";

import Payment from "../models/Payment.js";
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Address from "../models/Address.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";

const MAX_PRODUCT_QUANTITY = 10;

// Initialize Razorpay
const getRazorpay = () => {
  if (
    !process.env.RAZORPAY_KEY_ID ||
    !process.env.RAZORPAY_KEY_SECRET
  ) {
    throw new Error("Razorpay environment variables are missing.");
  }

  return new Razorpay({
    key_id: process.env.RAZORPAY_KEY_ID,
    key_secret: process.env.RAZORPAY_KEY_SECRET,
  });
};

// Calculate coupon discount
const calculateDiscount = (coupon, subtotal) => {
  let discount = 0;

  if (coupon.discountType === "percentage") {
    discount = (subtotal * coupon.discountValue) / 100;
  } else {
    discount = coupon.discountValue;
  }

  if (coupon.maximumDiscount > 0) {
    discount = Math.min(discount, coupon.maximumDiscount);
  }

  return Math.min(discount, subtotal);
};

// ========================================
// CREATE RAZORPAY ORDER
// ========================================

export const createPaymentOrder = async (req, res) => {
  try {
    const { addressId, couponCode } = req.body;

    if (!addressId) {
      return res.status(400).json({
        success: false,
        message: "Delivery address is required.",
      });
    }

    // Find customer's address
    const address = await Address.findOne({
      _id: addressId,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        success: false,
        message: "Delivery address not found.",
      });
    }

    // Get customer's cart
    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Your cart is empty.",
      });
    }

    let subtotal = 0;

    const orderItems = [];

    // Track total quantity of each product
    const productQuantities = new Map();

    // Calculate subtotal and validate products
    for (const item of cart.items) {
      const product = item.product;

      if (!product || !product.isActive) {
        return res.status(400).json({
          success: false,
          message: "One or more products are unavailable.",
        });
      }

      if (
        !Number.isInteger(item.quantity) ||
        item.quantity < 1
      ) {
        return res.status(400).json({
          success: false,
          message: "Invalid product quantity.",
        });
      }

      const productId = product._id.toString();

      const previousQuantity =
        productQuantities.get(productId) || 0;

      const totalProductQuantity =
        previousQuantity + item.quantity;

      // Check maximum 10 units per product
      if (totalProductQuantity > MAX_PRODUCT_QUANTITY) {
        return res.status(400).json({
          success: false,
          message: `You can order a maximum of ${MAX_PRODUCT_QUANTITY} units of ${product.name}.`,
        });
      }

      productQuantities.set(
        productId,
        totalProductQuantity
      );

      // Check combined stock for this product
      if (totalProductQuantity > product.stock) {
        return res.status(400).json({
          success: false,
          message: `${product.name} does not have enough stock.`,
        });
      }

      subtotal += product.price * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        image: product.image,
        price: product.price,
        quantity: item.quantity,
        selectedSize: item.selectedSize,
        selectedColor: item.selectedColor,
      });
    }

    // Calculate shipping
    const shippingCharge = subtotal >= 1000 ? 0 : 100;

    // Validate coupon
    let discount = 0;
    let appliedCouponCode = "";

    if (couponCode && couponCode.trim()) {
      const normalizedCode = couponCode.trim().toUpperCase();

      const coupon = await Coupon.findOne({
        code: normalizedCode,
        isActive: true,
      });

      if (!coupon) {
        return res.status(400).json({
          success: false,
          message: "Invalid or inactive coupon.",
        });
      }

      if (
        coupon.expiryDate &&
        new Date(coupon.expiryDate) < new Date()
      ) {
        return res.status(400).json({
          success: false,
          message: "This coupon has expired.",
        });
      }

      if (subtotal < coupon.minimumOrderAmount) {
        return res.status(400).json({
          success: false,
          message: `Minimum order amount for this coupon is ₹${coupon.minimumOrderAmount}.`,
        });
      }

      if (
        coupon.usageLimit > 0 &&
        coupon.usedCount >= coupon.usageLimit
      ) {
        return res.status(400).json({
          success: false,
          message: "This coupon usage limit has been reached.",
        });
      }

      discount = calculateDiscount(coupon, subtotal);
      appliedCouponCode = coupon.code;
    }

    // Calculate final amount
    const totalAmount = Math.max(
      0,
      subtotal + shippingCharge - discount
    );

    if (totalAmount <= 0) {
      return res.status(400).json({
        success: false,
        message: "Invalid payment amount.",
      });
    }

    // Create Razorpay order
    const razorpay = getRazorpay();

    const razorpayOrder = await razorpay.orders.create({
      amount: Math.round(totalAmount * 100),
      currency: "INR",
      receipt: `receipt_${Date.now()}`,
    });

    // Create order in MongoDB
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,

      shippingAddress: {
        fullName: address.fullName,
        phone: address.phone,
        houseNumber: address.houseNumber,
        street: address.street,
        city: address.city,
        state: address.state,
        postalCode: address.postalCode,
        country: address.country,
      },

      subtotal,
      shippingCharge,
      discount,
      couponCode: appliedCouponCode,
      totalAmount,

      paymentMethod: "Razorpay",
      paymentStatus: "Pending",
      orderStatus: "Placed",

      razorpayOrderId: razorpayOrder.id,
    });

    // Create separate payment record
    const paymentRecord = await Payment.create({
      user: req.user._id,
      order: order._id,
      paymentMethod: "Razorpay",
      paymentProvider: "Razorpay",
      amount: totalAmount,
      currency: "INR",
      razorpayOrderId: razorpayOrder.id,
      status: "Pending",
    });

    return res.status(201).json({
      success: true,
      message: "Payment order created successfully.",
      orderId: order._id,
      paymentId: paymentRecord._id,
      razorpayOrderId: razorpayOrder.id,
      amount: razorpayOrder.amount,
      currency: razorpayOrder.currency,
      key: process.env.RAZORPAY_KEY_ID,
    });
  } catch (error) {
    console.error("Create Payment Order Error:", error);

    return res.status(500).json({
      success: false,
      message: "Unable to create payment order.",
      error: error.message,
    });
  }
};

// ========================================
// VERIFY RAZORPAY PAYMENT
// ========================================

export const verifyPayment = async (req, res) => {
  let session;

  try {
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
    } = req.body;

    if (
      !razorpay_order_id ||
      !razorpay_payment_id ||
      !razorpay_signature
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details are incomplete.",
      });
    }

    // Find customer's order
    const order = await Order.findOne({
      razorpayOrderId: razorpay_order_id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Prevent duplicate payment processing
    if (order.paymentStatus === "Paid") {
      return res.status(200).json({
        success: true,
        message: "Payment already verified.",
        order,
      });
    }

    if (order.paymentStatus !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "This order cannot be verified.",
      });
    }

    const razorpay = getRazorpay();

    // Generate expected signature
    const generatedSignature = crypto
      .createHmac("sha256", process.env.RAZORPAY_KEY_SECRET)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    const signaturesMatch =
      generatedSignature.length === razorpay_signature.length &&
      crypto.timingSafeEqual(
        Buffer.from(generatedSignature),
        Buffer.from(razorpay_signature)
      );

    if (!signaturesMatch) {
      return res.status(400).json({
        success: false,
        message: "Payment verification failed.",
      });
    }

    // Fetch payment details directly from Razorpay
    const razorpayPayment = await razorpay.payments.fetch(
      razorpay_payment_id
    );

    if (
      razorpayPayment.order_id !== razorpay_order_id ||
      razorpayPayment.status !== "captured" ||
      razorpayPayment.currency !== "INR" ||
      razorpayPayment.amount !== Math.round(order.totalAmount * 100)
    ) {
      return res.status(400).json({
        success: false,
        message: "Payment details do not match or payment is not captured.",
      });
    }

    // Group order quantities by product
    const productQuantities = new Map();

    for (const item of order.items) {
      const productId = item.product.toString();

      const previousQuantity =
        productQuantities.get(productId) || 0;

      const totalProductQuantity =
        previousQuantity + item.quantity;

      if (totalProductQuantity > MAX_PRODUCT_QUANTITY) {
        return res.status(400).json({
          success: false,
          message: `You can order a maximum of ${MAX_PRODUCT_QUANTITY} units of each product.`,
        });
      }

      productQuantities.set(
        productId,
        totalProductQuantity
      );
    }

    // Start MongoDB transaction
    session = await mongoose.startSession();

    await session.withTransaction(async () => {
      const currentOrder = await Order.findById(order._id).session(
        session
      );

      if (!currentOrder) {
        throw new Error("Order not found.");
      }

      if (currentOrder.paymentStatus === "Paid") {
        return;
      }

      if (currentOrder.paymentStatus !== "Pending") {
        throw new Error("This order cannot be verified.");
      }

      // Update stock once per product using combined quantity
      for (const [productId, totalQuantity] of productQuantities) {
        const updatedProduct = await Product.findOneAndUpdate(
          {
            _id: productId,
            isActive: true,
            stock: { $gte: totalQuantity },
          },
          {
            $inc: {
              stock: -totalQuantity,
            },
          },
          {
            new: true,
            session,
          }
        );

        if (!updatedProduct) {
          throw new Error(
            "A product is unavailable or no longer has enough stock."
          );
        }
      }

      // Update coupon usage
      if (currentOrder.couponCode) {
        await Coupon.findOneAndUpdate(
          {
            code: currentOrder.couponCode,
          },
          {
            $inc: {
              usedCount: 1,
            },
          },
          {
            session,
          }
        );
      }

      // Update order
      currentOrder.razorpayPaymentId = razorpay_payment_id;
      currentOrder.paymentStatus = "Paid";
      currentOrder.orderStatus = "Placed";

      await currentOrder.save({ session });

      // Update separate Payment document
      const updatedPayment = await Payment.findOneAndUpdate(
        {
          order: currentOrder._id,
          user: req.user._id,
          razorpayOrderId: razorpay_order_id,
          status: "Pending",
        },
        {
          $set: {
            razorpayPaymentId: razorpay_payment_id,
            razorpaySignature: razorpay_signature,
            status: "Paid",
            paidAt: new Date(),
          },
        },
        {
          new: true,
          session,
        }
      );

      if (!updatedPayment) {
        throw new Error("Payment record not found.");
      }

      // Clear customer's cart
      await Cart.findOneAndUpdate(
        {
          user: req.user._id,
        },
        {
          $set: {
            items: [],
          },
        },
        {
          session,
        }
      );
    });

    const updatedOrder = await Order.findById(order._id);

    return res.status(200).json({
      success: true,
      message: "Payment verified successfully.",
      order: updatedOrder,
    });
  } catch (error) {
    console.error("Verify Payment Error:", error);

    return res.status(500).json({
      success: false,
      message: "Payment verification failed.",
      error: error.message,
    });
  } finally {
    if (session) {
      await session.endSession();
    }
  }
};
