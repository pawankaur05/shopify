
import Order from "../models/Order.js";
import Cart from "../models/Cart.js";
import Address from "../models/Address.js";
import Product from "../models/Product.js";
import Coupon from "../models/Coupon.js";

const MAX_PRODUCT_QUANTITY = 10;

// Create Cash on Delivery Order
export const createCODOrder = async (req, res) => {
  try {
    const { addressId, couponCode } = req.body;

    if (!addressId) {
      return res.status(400).json({
        message: "Delivery address is required.",
      });
    }

    const address = await Address.findOne({
      _id: addressId,
      user: req.user._id,
    });

    if (!address) {
      return res.status(404).json({
        message: "Delivery address not found.",
      });
    }

    const cart = await Cart.findOne({
      user: req.user._id,
    }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({
        message: "Your cart is empty.",
      });
    }

    let subtotal = 0;
    const orderItems = [];

    // Track total quantity for each individual product
    const productQuantities = new Map();

    // Calculate subtotal using actual product prices
    for (const item of cart.items) {
      const product = item.product;

      if (!product || !product.isActive) {
        return res.status(400).json({
          message: "One or more products are unavailable.",
        });
      }

      const productId = product._id.toString();

      const previousQuantity =
        productQuantities.get(productId) || 0;

      const totalProductQuantity =
        previousQuantity + item.quantity;

      productQuantities.set(
        productId,
        totalProductQuantity
      );

      // Check maximum 10 units per individual product
      if (totalProductQuantity > MAX_PRODUCT_QUANTITY) {
        return res.status(400).json({
          message: `You can order a maximum of 10 units of ${product.name}.`,
        });
      }

      // Check available stock
      if (totalProductQuantity > product.stock) {
        return res.status(400).json({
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

    const shippingCharge = subtotal >= 1000 ? 0 : 100;

    // Validate coupon again on the backend
    let discount = 0;
    let appliedCoupon = null;

    if (couponCode && couponCode.trim()) {
      const coupon = await Coupon.findOne({
        code: couponCode.trim().toUpperCase(),
      });

      if (!coupon || !coupon.isActive) {
        return res.status(400).json({
          message: "Invalid or inactive coupon.",
        });
      }

      if (coupon.expiryDate <= new Date()) {
        return res.status(400).json({
          message: "This coupon has expired.",
        });
      }

      if (subtotal < coupon.minimumOrderAmount) {
        return res.status(400).json({
          message: `Minimum order amount for this coupon is ₹${coupon.minimumOrderAmount}.`,
        });
      }

      if (
        coupon.usageLimit > 0 &&
        coupon.usedCount >= coupon.usageLimit
      ) {
        return res.status(400).json({
          message: "This coupon usage limit has been reached.",
        });
      }

      if (coupon.discountType === "percentage") {
        discount = (subtotal * coupon.discountValue) / 100;
      } else {
        discount = coupon.discountValue;
      }

      if (
        coupon.maximumDiscount > 0 &&
        discount > coupon.maximumDiscount
      ) {
        discount = coupon.maximumDiscount;
      }

      // Discount cannot exceed the subtotal
      discount = Math.min(discount, subtotal);

      appliedCoupon = coupon;
    }

    const totalAmount = Math.max(
      0,
      subtotal + shippingCharge - discount
    );

    // Create order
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
      couponCode: appliedCoupon ? appliedCoupon.code : "",

      totalAmount,

      paymentMethod: "COD",
      paymentStatus: "Pending",
      orderStatus: "Placed",
    });

    // Increment coupon usage only after successful order creation
    if (appliedCoupon) {
      const couponUpdate = await Coupon.findOneAndUpdate(
        {
          _id: appliedCoupon._id,
          isActive: true,
          expiryDate: { $gt: new Date() },
          ...(appliedCoupon.usageLimit > 0
            ? { usedCount: { $lt: appliedCoupon.usageLimit } }
            : {}),
        },
        {
          $inc: { usedCount: 1 },
        },
        { new: true }
      );

      if (!couponUpdate) {
        await Order.findByIdAndDelete(order._id);

        return res.status(400).json({
          message: "This coupon is no longer available.",
        });
      }
    }

    // Reduce product stock
    for (const item of cart.items) {
      await Product.findByIdAndUpdate(item.product._id, {
        $inc: {
          stock: -item.quantity,
        },
      });
    }

    // Empty cart after successful order
    cart.items = [];
    await cart.save();

    res.status(201).json({
      message: "Order placed successfully.",
      order,
    });
  } catch (error) {
    console.error("COD Order Error:", error);

    res.status(500).json({
      message: "Unable to place order.",
      error: error.message,
    });
  }
};

// Get My Orders
export const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({
      user: req.user._id,
    }).sort({ createdAt: -1 });

    res.status(200).json({
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch orders.",
      error: error.message,
    });
  }
};

// Get All Orders (Admin)
export const getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      count: orders.length,
      orders,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to fetch all orders.",
      error: error.message,
    });
  }
};

// Update Order Status (Admin)
export const updateOrderStatus = async (req, res) => {
  try {
    const { orderStatus } = req.body;

    const allowedStatuses = [
      "Placed",
      "Processing",
      "Shipped",
      "Delivered",
      "Cancelled",
    ];

    if (!allowedStatuses.includes(orderStatus)) {
      return res.status(400).json({
        success: false,
        message: "Invalid order status.",
      });
    }

    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    order.orderStatus = orderStatus;

    await order.save();

    res.status(200).json({
      success: true,
      message: "Order status updated successfully.",
      order,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to update order status.",
      error: error.message,
    });
  }
};

// Mark COD Payment as Paid (Admin)
export const markCODPaymentAsPaid = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);

    if (!order) {
      return res.status(404).json({
        success: false,
        message: "Order not found.",
      });
    }

    // Only COD orders can be manually marked as paid
    if (order.paymentMethod !== "COD") {
      return res.status(400).json({
        success: false,
        message: "Only COD payments can be manually updated.",
      });
    }

    // Prevent duplicate payment updates
    if (order.paymentStatus === "Paid") {
      return res.status(400).json({
        success: false,
        message: "This order is already marked as paid.",
      });
    }

    if (order.paymentStatus !== "Pending") {
      return res.status(400).json({
        success: false,
        message: "This payment cannot be marked as paid.",
      });
    }

    // Payment should only be confirmed after delivery
    if (order.orderStatus !== "Delivered") {
      return res.status(400).json({
        success: false,
        message: "COD payment can only be marked as paid after delivery.",
      });
    }

    order.paymentStatus = "Paid";

    await order.save();

    res.status(200).json({
      success: true,
      message: "COD payment marked as paid successfully.",
      order,
    });
  } catch (error) {
    console.error("Mark COD Payment Error:", error);

    res.status(500).json({
      success: false,
      message: "Unable to update payment status.",
    });
  }
};

// Get Single Order
export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    }).populate("items.product");

    if (!order) {
      return res.status(404).json({
        message: "Order not found.",
      });
    }

    res.status(200).json({
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to fetch order.",
      error: error.message,
    });
  }
};

// Cancel Order
export const cancelOrder = async (req, res) => {
  try {
    const order = await Order.findOne({
      _id: req.params.id,
      user: req.user._id,
    });

    if (!order) {
      return res.status(404).json({
        message: "Order not found.",
      });
    }

    if (
      !["Placed", "Processing"].includes(order.orderStatus) ||
      order.paymentStatus === "Paid"
    ) {
      return res.status(400).json({
        message: "This order cannot be cancelled.",
      });
    }

    for (const item of order.items) {
      await Product.findByIdAndUpdate(item.product, {
        $inc: {
          stock: item.quantity,
        },
      });
    }

    order.orderStatus = "Cancelled";

    await order.save();

    res.status(200).json({
      message: "Order cancelled successfully.",
      order,
    });
  } catch (error) {
    res.status(500).json({
      message: "Unable to cancel order.",
      error: error.message,
    });
  }
};
