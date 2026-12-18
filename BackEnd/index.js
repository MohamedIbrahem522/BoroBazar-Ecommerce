import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { landingPage, landingCss } from "./views/landing.js";
import cors from "cors";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
import connectDB from "./config/db.js";
import categoryRoutes from "./Category/category.routes.js";
import productRoutes from "./Product/product.routes.js";
import authRoutes from "./Auth/auth.routes.js";
import { userRouter } from "./User/user.routes.js";
import { errorHandler, notFoundHandler } from "./middleware/errorHandler.js";
import orderRoutes from "./Orders/order.routes.js";


import reviewRouter from "./Reviews/review.routes.js";
const app = express();

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  message: {
    success: false,
    message: "Too many auth requests, try again later",
    code: "AUTH_RATE_LIMIT",
  },
});

connectDB();

app.use(helmet());
app.use(
  cors({
    origin: process.env.CORS_ORIGIN || "*",
    credentials: true,
  })
);

app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true, limit: "10kb" }));
app.use(cookieParser());
app.use(mongoSanitize());

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  message: {
    success: false,
    message: "Too many requests. Please try again later.",
    code: "RATE_LIMIT_EXCEEDED",
  },
});

app.use("/api", limiter);


app.get("/", (req, res) => {
  res.type("html").send(landingPage("mongo"));
});

app.get("/assets/landing.css", (req, res) => {
  res.type("text/css").send(landingCss);
});

app.get("/health", async (req, res) => {
  const states = ["disconnected", "connected", "connecting", "disconnecting"];
  const state = mongoose.connection.readyState;
  res.status(state === 1 ? 200 : 503).json({
    success: state === 1,
    service: "Boro Bazar API",
    version: "1.0.0",
    database: states[state] || "unknown",
    uptimeSeconds: Math.round(process.uptime()),
  });
});

app.use("/api/auth", authLimiter, authRoutes);
app.use("/api/categories", categoryRoutes);
app.use("/api/products", productRoutes);
app.use("/api/users", userRouter);
app.use('/api/reviews', reviewRouter);
app.use('/api/orders', orderRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

const PORT = process.env.PORT || 5000;

const startServer = async () => {
  try {
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (error) {
    console.error("Server failed to start:", error.message);
    process.exit(1);
  }
};

startServer();

export default app;

// Category routes

// app.listen(3000, () => {
//   console.log('Server is running on port 3000');
// });
