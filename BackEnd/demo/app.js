/**
 * Express app for the hosted demo.
 *
 * It keeps the real API's routes, permissions and response shapes, but serves them
 * from the in-memory store in ./store.js instead of MongoDB, and signs its own
 * tokens with ./auth.js. The Mongoose models in the repository are untouched and
 * are what the real API uses.
 */
import express from "express";
import crypto from "node:crypto";
import { store, createStore, withStore } from "./store.js";
import { landingPage } from "../views/landing.js";
import { OG_IMAGE, OG_IMAGE_TYPE } from "./og-image.js";
import {
  verifyPassword,
  readCookie,
  issueTokens,
  verifyToken,
  protect,
  admin,
  user as userOnly,
  cookieOptions,
  ACCESS_TTL_SECONDS,
  REFRESH_TTL_SECONDS,
} from "./auth.js";

const app = express();

app.use(express.json({ limit: "20kb" }));
app.use(express.urlencoded({ extended: true, limit: "20kb" }));

// A browser gets its own disposable workspace, stored in D1 so it survives the
// runtime handing the next request to a fresh instance. Without that, a demo
// flow such as "sign up, then verify the email" would land on a store that never
// saw the sign-up.
const TABLE = "demo_workspaces";
const WRITE_METHODS = ["POST", "PUT", "PATCH", "DELETE"];
const database = () => globalThis.__BORO_ENV?.DB || null;

const loadWorkspace = async (db, key) => {
  if (!db || !key) return null;
  try {
    const row = await db.prepare(`SELECT data FROM ${TABLE} WHERE id = ?`).bind(key).first();
    return row && row.data ? JSON.parse(row.data) : null;
  } catch (error) {
    console.error("[demo] workspace load failed:", error.message);
    return null;
  }
};

const saveWorkspace = async (db, key, snapshot) => {
  const time = Date.now();
  try {
    await db
      .prepare(`INSERT INTO ${TABLE} (id, data, updated_at) VALUES (?, ?, ?) ON CONFLICT(id) DO UPDATE SET data = excluded.data, updated_at = excluded.updated_at`)
      .bind(key, JSON.stringify(snapshot), time)
      .run();
    if (Math.random() < 0.1) {
      await db.prepare(`DELETE FROM ${TABLE} WHERE updated_at < ?`).bind(time - 60 * 60 * 1000).run();
    }
  } catch (error) {
    console.error("[demo] workspace save failed:", error.message);
  }
};

app.use(async (req, res, next) => {
  if (req.path !== "/health" && !req.path.startsWith("/api/")) return next();
  const writes = WRITE_METHODS.includes(req.method);
  if (writes && req.get("sec-fetch-site") === "cross-site") {
    return res.status(403).json({ success: false, message: "Cross-site writes are not allowed" });
  }
  const db = database();
  let key = readCookie(req, "boroSandbox");
  let saved = await loadWorkspace(db, key);
  if (!saved) {
    key = crypto.randomBytes(24).toString("base64url");
    res.cookie("boroSandbox", key, { httpOnly: true, sameSite: "lax", path: "/", secure: process.env.NODE_ENV === "production", maxAge: 60 * 60 * 1000 });
  }
  const workspace = createStore(saved);
  // A brand new workspace is saved straight away: otherwise every read would
  // mint another one and two reads on the same page could disagree.
  if (!saved && db) await saveWorkspace(db, key, workspace.snapshot());
  res.set("Cache-Control", "no-store");
  if (db && writes) {
    // Persist before the response goes out, so the next request, which may land
    // on another instance, reads what this one changed.
    const sendJson = res.json.bind(res);
    let stored = false;
    res.json = (body) => {
      if (stored) return sendJson(body);
      stored = true;
      saveWorkspace(db, key, workspace.snapshot()).then(() => sendJson(body), () => sendJson(body));
      return res;
    };
  }
  return withStore(workspace, next);
});

const require_ = protect(store);
const fail = (res, result) => res.status(result.error.status).json({ success: false, message: result.error.message });
const code = () => String(crypto.randomInt(100000, 999999));

/* ----------------------------------------------------------------- assets --- */

/**
 * Product and category images for the demo. They are generated SVGs served from
 * this Worker, so the explorer shows real pictures without depending on an
 * outside image host.
 */
const svgImage = (name) => {
  let h = 0;
  for (let i = 0; i < name.length; i++) h = (h * 31 + name.charCodeAt(i)) % 360;
  const hue = h;
  const hue2 = (h + 38) % 360;
  const label = String(name).slice(0, 40);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 600 400" width="600" height="400" role="img" aria-label="${label}">
  <defs>
    <linearGradient id="g" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0" stop-color="hsl(${hue} 46% 34%)"/>
      <stop offset="1" stop-color="hsl(${hue2} 42% 16%)"/>
    </linearGradient>
  </defs>
  <rect width="600" height="400" fill="url(#g)"/>
  <g fill="none" stroke="rgba(255,255,255,0.16)" stroke-width="2">
    <circle cx="300" cy="200" r="120"/>
    <circle cx="300" cy="200" r="78"/>
    <path d="M60 330 L200 190 L330 320 L450 210 L540 300"/>
  </g>
  <g fill="rgba(255,255,255,0.10)">
    <rect x="60" y="60" width="150" height="96" rx="14"/>
    <rect x="410" y="86" width="120" height="120" rx="60"/>
  </g>
</svg>`;
};

app.get("/assets/:file", (req, res) => {
  const file = String(req.params.file || "");
  const match = /^([a-z0-9-]{1,80})\.svg$/.exec(file);
  if (!match) return res.status(404).type("text/plain").send("Not found");
  res.set("Content-Type", "image/svg+xml; charset=utf-8");
  res.set("Cache-Control", "public, max-age=86400");
  res.status(200).send(svgImage(match[1].replace(/-/g, " ")));
});

/* ------------------------------------------------------------------ pages --- */

const requestOrigin = (req) => {
  const host = String(req.get("host") || "").replace(/[^a-zA-Z0-9.:\-]/g, "");
  const proto = String(req.get("x-forwarded-proto") || req.protocol || "https").replace(/[^a-z]/g, "");
  return host ? `${proto === "http" ? "http" : "https"}://${host}` : "";
};

const page = (req, res) => res.status(200).type("html").send(landingPage("memory", requestOrigin(req)));

// The link-preview image. LinkedIn and other crawlers need a real image URL.
app.get("/og.jpg", (req, res) => {
  res.set("Content-Type", OG_IMAGE_TYPE);
  res.set("Cache-Control", "public, max-age=86400");
  res.status(200).send(Buffer.from(OG_IMAGE, "base64"));
});
app.get("/", page);
app.get(["/index", "/index.html"], page);

app.get("/health", (req, res) => {
  res.status(200).json({
    success: true,
    service: "Boro Bazar API",
    version: "1.0.0",
    dataStore: "in-memory demo store",
    seededAt: store.seededAt,
    ...store.counts(),
  });
});

/* ------------------------------------------------------------------- auth --- */

const router = express.Router();

router.post("/signup", (req, res) => {
  const { name, email, password } = req.body || {};
  const result = store.createUser({ name, email, password });
  if (result.error) return fail(res, result);
  const otp = code();
  store.setOtp(email, otp, "verify-email");
  res.status(201).json({
    success: true,
    message: "Account created. Verify the email to finish signing up.",
    user: result.user,
    demoOtp: otp,
  });
});

router.post("/login", (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) return res.status(400).json({ success: false, message: "Email and password are required" });
  const found = store.findUserByEmail(email);
  if (!found) return res.status(401).json({ success: false, message: "Invalid email or password" });
  const raw = store.rawUser(found._id);
  if (!verifyPassword(password, raw.password)) {
    return res.status(401).json({ success: false, message: "Invalid email or password" });
  }
  const tokens = issueTokens(found);
  res.cookie("accessToken", tokens.accessToken, cookieOptions(ACCESS_TTL_SECONDS));
  res.cookie("refreshToken", tokens.refreshToken, cookieOptions(REFRESH_TTL_SECONDS));
  res.status(200).json({ success: true, message: "Logged in successfully", user: found, ...tokens });
});

router.post("/refresh-token", (req, res) => {
  const body = req.body || {};
  const value = body.refreshToken || readCookie(req, "refreshToken");
  const claims = verifyToken(value);
  if (!claims || claims.type !== "refresh") {
    return res.status(401).json({ success: false, message: "Invalid refresh token" });
  }
  const found = store.findUserById(claims.id);
  if (!found) return res.status(401).json({ success: false, message: "User not found" });
  const tokens = issueTokens(found);
  res.cookie("accessToken", tokens.accessToken, cookieOptions(ACCESS_TTL_SECONDS));
  res.status(200).json({ success: true, message: "Token refreshed", ...tokens });
});

router.post("/forgot-password", (req, res) => {
  const { email } = req.body || {};
  const found = store.findUserByEmail(email);
  if (!found) return res.status(404).json({ success: false, message: "User not found" });
  const otp = code();
  store.setOtp(email, otp, "reset-password");
  res.status(200).json({ success: true, message: "No email was sent. Use this simulated reset code.", demoOtp: otp });
});

router.post("/verify-otp", (req, res) => {
  const { email, otp } = req.body || {};
  const saved = store.readOtp(email);
  if (!saved) return res.status(400).json({ success: false, message: "No code was requested for this email" });
  if (saved.expiresAt < Date.now()) return res.status(400).json({ success: false, message: "The code has expired" });
  if (String(otp) !== saved.code) return res.status(400).json({ success: false, message: "Invalid code" });
  res.status(200).json({ success: true, message: "Code verified", resetToken: saved.code });
});

router.post("/reset-password", (req, res) => {
  const { email, otp, password } = req.body || {};
  const saved = store.readOtp(email);
  if (!saved || saved.expiresAt < Date.now() || saved.purpose !== "reset-password") {
    return res.status(400).json({ success: false, message: "No reset was requested for this email" });
  }
  if (String(otp) !== saved.code) return res.status(400).json({ success: false, message: "Invalid code" });
  const found = store.findUserByEmail(email);
  if (!found) return res.status(404).json({ success: false, message: "User not found" });
  const result = store.setPassword(found._id, password);
  if (result.error) return fail(res, result);
  store.clearOtp(email);
  res.status(200).json({ success: true, message: "Password updated. You can sign in now." });
});

router.post("/verify-email", (req, res) => {
  const { email, otp } = req.body || {};
  const saved = store.readOtp(email);
  if (!saved || saved.expiresAt < Date.now() || saved.purpose !== "verify-email") {
    return res.status(400).json({ success: false, message: "No verification was requested for this email" });
  }
  if (String(otp) !== saved.code) return res.status(400).json({ success: false, message: "Invalid code" });
  const result = store.markVerified(email);
  if (result.error) return fail(res, result);
  store.clearOtp(email);
  res.status(200).json({ success: true, message: "Email verified", user: result.user });
});

router.post("/google", (req, res) => {
  // This is deliberately not OAuth. Never accept an existing identity here.
  const email = "google-" + crypto.randomBytes(6).toString("hex") + "@example.com";
  const created = store.createUser({ name: "Sample Google Visitor", email, password: crypto.randomUUID() });
  if (created.error) return fail(res, created);
  const found = store.markVerified(email).user;
  const tokens = issueTokens(found);
  res.cookie("accessToken", tokens.accessToken, cookieOptions(ACCESS_TTL_SECONDS));
  res.status(200).json({
    success: true,
    simulated: true,
    message: "Google sign-in is simulated. No Google token is checked. This creates a new sample identity.",
    user: found,
    ...tokens,
  });
});

router.post("/logout", require_, (req, res) => {
  res.clearCookie("accessToken");
  res.clearCookie("refreshToken");
  res.status(200).json({ success: true, message: "Logged out" });
});

router.get("/profile", require_, (req, res) => {
  res.status(200).json({ success: true, user: req.user });
});

router.put("/change-password", require_, (req, res) => {
  const { currentPassword, newPassword } = req.body || {};
  const raw = store.rawUser(req.user._id);
  if (!verifyPassword(currentPassword, raw.password)) {
    return res.status(400).json({ success: false, message: "Current password is incorrect" });
  }
  const result = store.setPassword(req.user._id, newPassword);
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "Password changed successfully" });
});

app.use("/api/auth", router);

/* ------------------------------------------------------------- categories --- */

app.get("/api/categories", (req, res) => {
  const data = store.listCategories();
  res.status(200).json({ success: true, results: data.length, data });
});

app.post("/api/categories", (req, res) => {
  const result = store.createCategory(req.body || {});
  if (result.error) return fail(res, result);
  res.status(201).json({ success: true, message: "Category created successfully", data: result.category });
});

app.patch("/api/categories/:categoryId", (req, res) => {
  const result = store.updateCategory(req.params.categoryId, req.body || {});
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "Category updated successfully", data: result.category });
});

app.delete("/api/categories/:categoryId", (req, res) => {
  const result = store.deleteCategory(req.params.categoryId);
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "Category deleted successfully", data: { _id: result.deleted } });
});

/* --------------------------------------------------------------- products --- */

app.get("/api/products", (req, res) => {
  const data = store.listProducts({ categoryId: req.query.categoryId });
  res.status(200).json({ success: true, results: data.length, data });
});

app.get("/api/products/:productId", (req, res) => {
  const product = store.getProduct(req.params.productId);
  if (!product) return res.status(404).json({ success: false, message: "Product not found!" });
  res.status(200).json({ success: true, data: product });
});

app.post("/api/products", (req, res) => {
  const result = store.createProduct(req.body || {});
  if (result.error) return fail(res, result);
  res.status(201).json({ success: true, message: "Product created successfully", data: result.product });
});

app.patch("/api/products/:productId", (req, res) => {
  const result = store.updateProduct(req.params.productId, req.body || {});
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "Product updated successfully", data: result.product });
});

app.delete("/api/products/:productId", (req, res) => {
  const result = store.deleteProduct(req.params.productId);
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "Product deleted successfully", data: { _id: result.deleted } });
});

/* ------------------------------------------------------------------ users --- */

app.get("/api/users", require_, admin, (req, res) => {
  const data = store.listUsers();
  res.status(200).json({ success: true, results: data.length, data });
});

app.get("/api/users/:id", require_, (req, res) => {
  if (req.user.role !== "admin" && req.user._id !== req.params.id) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }
  const found = store.findUserById(req.params.id);
  if (!found) return res.status(404).json({ success: false, message: "User not found" });
  res.status(200).json({ success: true, data: found });
});

app.post("/api/users", require_, admin, (req, res) => {
  const result = store.createUser(req.body || {});
  if (result.error) return fail(res, result);
  res.status(201).json({ success: true, message: "User created successfully", data: result.user });
});

app.put("/api/users/myprofile/:id", require_, userOnly, (req, res) => {
  if (req.user._id !== req.params.id) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }
  const result = store.updateUser(req.params.id, req.body || {});
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "User updated successfully", data: result.user });
});

app.put("/api/users/update-user/:id", require_, admin, (req, res) => {
  const result = store.updateUser(req.params.id, req.body || {});
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "User updated successfully", data: result.user });
});

app.put("/api/users/password/:id", require_, userOnly, (req, res) => {
  if (req.user._id !== req.params.id) {
    return res.status(403).json({ success: false, message: "Not authorized" });
  }
  const result = store.setPassword(req.params.id, (req.body || {}).password);
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "Password updated successfully" });
});

app.delete("/api/users/:id", require_, admin, (req, res) => {
  const result = store.deleteUser(req.params.id);
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "User deleted successfully", data: { _id: result.deleted } });
});

/* ---------------------------------------------------------------- reviews --- */

app.get("/api/reviews", (req, res) => {
  const data = store.listReviews({ productId: req.query.productId });
  res.status(200).json({ success: true, results: data.length, data });
});

app.post("/api/reviews", (req, res) => {
  const result = store.createReview(req.body || {});
  if (result.error) return fail(res, result);
  res.status(201).json({ success: true, message: "Review created successfully", data: result.review });
});

app.patch("/api/reviews/:reviewId", (req, res) => {
  const result = store.updateReview(req.params.reviewId, req.body || {});
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "Review updated successfully", data: result.review });
});

app.delete("/api/reviews/:reviewId", (req, res) => {
  const result = store.deleteReview(req.params.reviewId);
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "Review deleted successfully", data: { _id: result.deleted } });
});

/* ----------------------------------------------------------------- orders --- */

app.get("/api/orders/all", require_, admin, (req, res) => {
  const data = store.listOrders();
  res.status(200).json({ success: true, message: "Orders fetched successfully", results: data.length, data });
});

app.get("/api/orders/user/:userId", require_, admin, (req, res) => {
  const data = store.listOrdersByUser(req.params.userId);
  res.status(200).json({ success: true, message: "User orders fetched successfully", results: data.length, data });
});

app.put("/api/orders/:id/status", require_, admin, (req, res) => {
  const result = store.updateOrderStatus(req.params.id, (req.body || {}).status);
  if (result.error) return fail(res, result);
  res.status(200).json({ success: true, message: "Order status updated", data: result.order });
});

app.post("/api/orders", require_, (req, res) => {
  const result = store.createOrder(req.body || {}, req.user);
  if (result.error) return fail(res, result);
  res.status(201).json({ success: true, message: "Order created successfully", data: result.order });
});

app.get("/api/orders", require_, (req, res) => {
  const data = store.listOrdersByUser(req.user._id);
  res.status(200).json({ success: true, message: "My orders fetched successfully", results: data.length, data });
});

app.get("/api/orders/:id", require_, (req, res) => {
  const order = store.getOrder(req.params.id);
  if (!order) return res.status(404).json({ success: false, message: "Order not found" });
  if (req.user.role !== "admin" && order.userId !== req.user._id) {
    return res.status(403).json({ success: false, message: "Not authorized to view this order" });
  }
  res.status(200).json({ success: true, message: "Order fetched successfully", data: order });
});

/* ---------------------------------------------------------------- uploads --- */

/**
 * The real API takes a multipart image on POST/PATCH /api/categories and
 * /api/products, pushes it to Cloudinary and stores { url, id }. A serverless
 * in-memory demo has no multipart parser and no bucket, so this route accepts
 * JSON and returns the same { url, id } shape. The landing page labels it as
 * simulated.
 */
app.post("/api/uploads", (req, res) => {
  const body = req.body || {};
  const upload = store.createUpload(body.filename, body.dataUrl);
  res.status(201).json({
    success: true,
    simulated: true,
    message: "Uploads are simulated in this demo: nothing is stored and no Cloudinary account is used.",
    data: upload,
  });
});

/* ------------------------------------------------------------- fallbacks --- */

app.use((req, res) => {
  res.status(404).json({ success: false, message: `Route ${req.method} ${req.path} is not part of this API.` });
});

app.use((err, req, res, next) => {
  console.error("[demo]", err.message);
  const status = err.status === 400 || err.status === 413 ? err.status : 500;
  res.status(status).json({ success: false, message: status === 500 ? "Internal Server Error" : "Invalid request body" });
});

export default app;
