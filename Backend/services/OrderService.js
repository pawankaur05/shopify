import Order from "../models/Order.js";
import Product from "../models/Product.js";

// Calculate Order Total
export const calculateOrderTotal = ({
  subtotal,
  shippingCharge = 0,
  discount = 0,
}) => {
  return subtotal + shippingCharge - discount;
};


// Create Order
export const createOrderService = async (orderData) => {
  const order = await Order.create(orderData);

  return order;
};


// Get Customer Orders
export const getCustomerOrdersService = async (userId) => {
  return await Order.find({
    user: userId,
  })
    .populate("items.product", "name image price")
    .sort({ createdAt: -1 });
};


// Get Single Order
export const getSingleOrderService = async (
  orderId,
  userId
) => {
  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  }).populate("items.product", "name image price");

  if (!order) {
    throw new Error("Order not found");
  }

  return order;
};


// Cancel Order
export const cancelOrderService = async (
  orderId,
  userId
) => {
  const order = await Order.findOne({
    _id: orderId,
    user: userId,
  });

  if (!order) {
    throw new Error("Order not found");
  }

  if (
    order.orderStatus === "Shipped" ||
    order.orderStatus === "Delivered" ||
    order.orderStatus === "Cancelled"
  ) {
    throw new Error("This order cannot be cancelled");
  }

  // Restore product stock
  for (const item of order.items) {
    await Product.findByIdAndUpdate(
      item.product,
      {
        $inc: {
          stock: item.quantity,
        },
      }
    );
  }

  order.orderStatus = "Cancelled";

  await order.save();

  return order;
};