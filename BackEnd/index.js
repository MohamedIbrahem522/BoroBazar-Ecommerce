import "dotenv/config";
import express from "express";
import mongoose from "mongoose";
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


const landingPage = `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>BoroBazar API</title>
<link rel="stylesheet" href="/assets/landing.css">
</head>
<body>
<div class="wrap">
  <h1>BoroBazar API</h1>
  <p class="lead">An e-commerce backend: JWT auth with refresh tokens, Google sign-in, email/OTP
  verification, categories, products, users, reviews and orders, image uploads and transactional email.
  Node.js, Express and MongoDB.</p>

  <div class="note">
    <strong>This is a demo instance.</strong> It runs with its own MongoDB that is seeded with sample
    data when the service starts, so everything you see here is throwaway: the data resets whenever the
    service restarts. Write endpoints (signup, login, orders) do work, but treat the data as disposable.
    Image uploads need a Cloudinary key and email is in console mode, so those two paths are switched off.
  </div>

  <h2>Try a read-only endpoint</h2>
  <ul class="links">
    <li><a href="/api/categories">GET /api/categories</a> - the seeded categories</li>
    <li><a href="/api/products">GET /api/products</a> - the seeded products</li>
    <li><a href="/health">GET /health</a> - service and database status</li>
  </ul>

  <h2>The rest of the API</h2>
  <ul class="links">
    <li><code>/api/auth</code> - signup, login, refresh token, forgot password, verify OTP, reset password, verify email, Google sign-in, logout, profile, change password</li>
    <li><code>/api/products</code> - list, get one, create, update, delete</li>
    <li><code>/api/categories</code> - list, create, update, delete</li>
    <li><code>/api/reviews</code>, <code>/api/orders</code>, <code>/api/users</code></li>
  </ul>
  <p class="small">Protected routes need a JWT: sign in through <code>/api/auth/login</code> and send the
  <code>accessToken</code> cookie. Create and update routes also need an admin account.</p>

  <footer>
    Free hosting, so the service sleeps after 15 minutes idle and the first request after that takes
    about a minute to wake it.
    <br><a href="https://github.com/MohamedIbrahem522/BoroBazar-Ecommerce">Source on GitHub</a> &middot;
    <a href="https://my-portfolio-gamma-five-35.vercel.app/">Portfolio</a>
  </footer>
</div>
</body>
</html>`;

const landingCss = `
:root { color-scheme: light dark; }
* { box-sizing: border-box; }
body { margin: 0; background: #0b1220; color: #e6edf7;
  font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, Arial, sans-serif; }
.wrap { max-width: 760px; margin: 0 auto; padding: 48px 22px 64px; }
h1 { font-size: 32px; margin: 0 0 10px; letter-spacing: -0.5px; }
h2 { font-size: 17px; margin: 32px 0 12px; color: #cfe0ff; }
p.lead { color: #9fb0c9; line-height: 1.65; font-size: 15px; margin: 0 0 24px; }
.note { background: #16203a; border: 1px solid #2a3a5c; border-left: 3px solid #f0b429;
  border-radius: 10px; padding: 16px 18px; color: #cfdcef; font-size: 14px; line-height: 1.65; }
.links { list-style: none; padding: 0; margin: 0; }
.links li { padding: 10px 0; border-bottom: 1px solid #1c2942; font-size: 14px; color: #b9c9e0; }
a { color: #7fb0ff; text-decoration: none; }
a:hover { text-decoration: underline; }
code { background: #16203a; padding: 2px 6px; border-radius: 6px; font-size: 13px; color: #d6e4ff; }
p.small { color: #8296b0; font-size: 13px; line-height: 1.7; }
footer { margin-top: 34px; color: #7d8ea8; font-size: 13px; line-height: 1.8; }
`;

app.get("/", (req, res) => {
  res.type("html").send(landingPage);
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
