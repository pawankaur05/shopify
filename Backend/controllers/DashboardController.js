import User from "../models/User.js";
import Product from "../models/Product.js";
import Order from "../models/Order.js";

// Get Admin Dashboard Statistics
export const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalProducts,
      totalOrders,
      pendingOrders,
      revenueData,
      recentOrders,
    ] = await Promise.all([
      User.countDocuments({ role: "user" }),

      Product.countDocuments({ isActive: true }),

      Order.countDocuments(),

      Order.countDocuments({
        orderStatus: "Placed",
      }),

      Order.aggregate([
        {
          $match: {
            paymentStatus: "Paid",
          },
        },
        {
          $group: {
            _id: null,
            totalRevenue: {
              $sum: "$totalAmount",
            },
          },
        },
      ]),

      Order.find()
        .populate("user", "name email")
        .sort({ createdAt: -1 })
        .limit(5),
    ]);

    const totalRevenue =
      revenueData.length > 0 ? revenueData[0].totalRevenue : 0;

    // Diagnostic checks
    const allUsers = await User.countDocuments();
    const allOrders = await Order.countDocuments();

    const userRoles = await User.aggregate([
      {
        $group: {
          _id: "$role",
          count: { $sum: 1 },
        },
      },
    ]);

    console.log("========== DASHBOARD DEBUG ==========");

    console.log("All Users:", allUsers);
    console.log("All Orders:", allOrders);
    console.log("Users by Role:", userRoles);

    console.log("Dashboard Count Results:");
    console.log("Total Users:", totalUsers);
    console.log("Total Products:", totalProducts);
    console.log("Total Orders:", totalOrders);
    console.log("Pending Orders:", pendingOrders);
    console.log("Total Revenue:", totalRevenue);

    console.log("=====================================");

    res.status(200).json({
      success: true,

      stats: {
        totalUsers,
        totalProducts,
        totalOrders,
        pendingOrders,
        totalRevenue,
      },

      recentOrders,
    });
  } catch (error) {
    console.error("Dashboard Error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch dashboard statistics",
      error: error.message,
    });
  }
};