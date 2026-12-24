import express from "express";
import cors from "cors";
import dns from "node:dns";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

// Configuration
import connectDB from "./config/Db.js";

// Middlewares
import { apiLimiter } from "./middlewares/RateLimitMiddleware.js";
import {
  notFound,
  errorHandler,
} from "./middlewares/ErrorMiddleware.js";

// Routes
import authRoutes from "./routes/AuthRoutes.js";
import ChatbotRoutes from "./routes/ChatbotRoutes.js";
import googleAuthRoutes from "./routes/GoogleAuthRoutes.js";
import productRoutes from "./routes/ProductRoutes.js";
import categoryRoutes from "./routes/CategoryRoutes.js";
import cartRoutes from "./routes/CartRoutes.js";
import wishlistRoutes from "./routes/WishlistRoutes.js";
import addressRoutes from "./routes/AddressRoutes.js";
import orderRoutes from "./routes/OrderRoutes.js";
import paymentRoutes from "./routes/PaymentRoutes.js";
import reviewRoutes from "./routes/ReviewRoutes.js";
import couponRoutes from "./routes/CouponRoutes.js";
import adminRoutes from "./routes/AdminRoutes.js";
import dashboardRoutes from "./routes/DashboardRoutes.js";
import inventoryRoutes from "./routes/InventoryRoutes.js";
import userRoutes from "./routes/UserRoutes.js";

dotenv.config();

// DNS configuration
dns.setServers(["8.8.8.8", "8.8.4.4"]);
dns.setDefaultResultOrder("ipv4first");  //PUTS IPV4 FIRST IN THE ORDER IF IPV6FAILS. //connects to server

const app = express();
app.set("trust proxy", 1);

// Get current directory
const __filename = fileURLToPath(import.meta.url);   //contains the complete path
const __dirname = path.dirname(__filename);   //excludes the filename and returns the remaining path

// CORS configuration
app.use(
  cors({
    origin: [
      "http://localhost:5173",
      "https://frontend-five-liart-86.vercel.app",
    ],
    credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

// General middleware
app.use(express.json());// for reading req.body
app.use(express.urlencoded({ extended: true }));  //read urlencoded formdata sent by frontend and convert into js object 


// Static uploads folder
app.use("/uploads", express.static(path.join(__dirname, "uploads")));

// API rate limiter
app.use("/api", apiLimiter);

// API routes
app.use("/api/auth", authRoutes);
app.use("/api/auth", googleAuthRoutes);

app.use("/api/products", productRoutes);
app.use("/api/chatbot", ChatbotRoutes);

app.use("/api/categories", categoryRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/addresses", addressRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/reviews", reviewRoutes);
app.use("/api/coupons", couponRoutes);

app.use("/api/admin", adminRoutes);
app.use("/api/dashboard", dashboardRoutes);
app.use("/api/inventory", inventoryRoutes);
app.use("/api/users", userRoutes);

// Health check
app.get("/", (req, res) => {
  res.status(200).json({
    success: true,
    message: "Shopify API is running",
  });
});

// Handle unknown routes
app.use(notFound);

// Global error handler
app.use(errorHandler);

// Start server after database connection
const PORT = process.env.PORT || 8000;

const startServer = async () => {
  try {
    await connectDB();

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();

//dns was used for finding the mongodb server not for connecting .
//and we need to connect the mongodb server with our express server for communication.