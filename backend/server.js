
require("dotenv").config();
const dns=require("dns")
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const cookieParser = require("cookie-parser");


const connectDB = require("./src/config/db");

const healthRoutes = require("./src/routes/healthRoutes");
const authRoutes = require("./src/routes/authRoutes");
const productRoutes = require("./src/routes/productRoutes")
const cartRoutes = require("./src/routes/cartRoutes");
const wishlistRoutes = require("./src/routes/wishlistRoutes");
const orderRoutes = require("./src/routes/orderRoutes");
const paymentRoutes = require("./src/routes/paymentRoutes");
const emailRoutes = require("./src/routes/emailRoutes");
const promotionRoutes = require("./src/routes/promotionRoutes");
const storefrontRoutes = require("./src/routes/storefrontRoutes");




const {
  notFound,
  errorHandler,
} = require("./src/middleware/errorMiddleware");

dns.setServers(["1.1.1.1","8.8.8.8"])

const app = express();

app.use(cookieParser());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


const allowedOrigins = new Set([
  "https://solesphere-2ulff7dzp-gautam99-coder.vercel.app",
  "https://solesphere-msup.vercel.app",
  "https://solesphere-xvmu.onrender.com",
  "http://localhost:5173",
  ...String(process.env.CLIENT_URL || "").split(",").map((origin) => origin.trim()).filter(Boolean),
]);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.has(origin)) return callback(null, true);
    return callback(new Error("This origin is not allowed by CORS."));
  },
  credentials: true,
}));

// Body parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// Request logging
if (process.env.NODE_ENV === "development") {
  app.use(morgan("dev"));
}

// Welcome route
app.get("/", (req, res) => {
  res.json({
    success: true,
    message: "Welcome to SoleSphere API",
  });
});

// API routes
app.use("/api/health", healthRoutes);
app.use("/api/auth", authRoutes);
app.use("/api/products",productRoutes);
app.use("/api/cart", cartRoutes);
app.use("/api/wishlist", wishlistRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/payments", paymentRoutes);
app.use("/api/emails", emailRoutes);
app.use("/api/promotions", promotionRoutes);
app.use("/api/storefront", storefrontRoutes);

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start server
const startServer = async () => {
  try {
    await connectDB();

    const PORT = process.env.PORT || 5000;

    app.listen(PORT, () => {
      console.log(
        `SoleSphere server running on port ${PORT}`
      );
      console.log(`http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error("Server startup failed:", error.message);
    process.exit(1);
  }
};

startServer();
