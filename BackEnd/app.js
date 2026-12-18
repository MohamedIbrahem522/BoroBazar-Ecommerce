import { fileURLToPath } from "node:url";
import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
import { landingPage } from "./views/landing.js";
import cors from "cors";
import helmet from "helmet";
import mongoSanitize from "express-mongo-sanitize";
import rateLimit from "express-rate-limit";
import cookieParser from "cookie-parser";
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
  max: Number(process.env.AUTH_RATE_LIMIT_MAX || 10),
  message: {
    success: false,
    message: "Too many auth requests, try again later",
    code: "AUTH_RATE_LIMIT",
  },
});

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
  max: Number(process.env.RATE_LIMIT_MAX || 100),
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

const specPath = fileURLToPath(new URL("./openapi.yaml", import.meta.url));
app.get(["/docs", "/openapi.yaml"], (_req, res) => {
  res.type("application/yaml").sendFile(specPath);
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

export default app;
