/**
 * Express app for the hosted demo.
 *
 * It keeps the real API's routes and response shapes, but serves them from the
 * in-memory store in ./store.js instead of MongoDB. The Mongoose models in the
 * repository are untouched and are what the real API uses.
 */
import express from "express";
import { store } from "./store.js";
import { landingPage, landingCss } from "../views/landing.js";

const app = express();

app.use(express.json({ limit: "100kb" }));
app.use(express.urlencoded({ extended: true, limit: "100kb" }));

app.get("/", (req, res) => {
  // The landing page is a static file on the host; send the root there.
  res.redirect(302, "/index.html");
});

app.get("/index", (req, res) => {
  res.redirect(302, "/index.html");
});

app.get("/assets/landing.css", (req, res) => {
  res.type("text/css").send(landingCss);
});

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

app.get("/api/categories", (req, res) => {
  const data = store.listCategories();
  res.status(200).json({ success: true, results: data.length, data });
});

app.post("/api/categories", (req, res) => {
  const result = store.createCategory({ name: req.body?.name });
  if (result.error) {
    return res.status(result.error.status).json({ success: false, message: result.error.message });
  }
  res.status(201).json({ success: true, data: result.category });
});

app.get("/api/products", (req, res) => {
  const data = store.listProducts({ categoryId: req.query.categoryId });
  res.status(200).json({ success: true, results: data.length, data });
});

app.get("/api/products/:productId", (req, res) => {
  const product = store.getProduct(req.params.productId);
  if (!product) {
    return res.status(404).json({ success: false, message: "Product not found!" });
  }
  res.status(200).json({ success: true, data: product });
});

app.post("/api/products", (req, res) => {
  const result = store.createProduct(req.body || {});
  if (result.error) {
    return res.status(result.error.status).json({ success: false, message: result.error.message });
  }
  res.status(201).json({ success: true, data: result.product });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route ${req.method} ${req.path} is not part of the demo. The real API adds auth, reviews, orders and uploads.`,
  });
});

app.use((err, req, res, next) => {
  console.error("[demo]", err.message);
  res.status(500).json({ success: false, message: "Internal Server Error" });
});

export default app;
