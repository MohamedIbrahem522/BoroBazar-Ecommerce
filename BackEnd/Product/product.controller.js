import cloudinary from "../utils/cloud.js";
import Product from "./product.schema.js";
import slugify from "slugify";
import CustomError from "../utils/customError.js";
import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";
import { uploadToCloudinary } from "../utils/uploadToCloudinary.js";

////////////////////////////
// Create Product
////////////////////////////
export const createProduct = asyncHandler(async (req, res, next) => {
  if (!req.file) {
    return next(new CustomError("Product image is required!", 400));
  }

  const { name, description, price, categoryId, stock } = req.body;

  if (!name || !description || !price || !categoryId) {
    return next(new CustomError("Please provide all required fields (name, description, price, categoryId)", 400));
  }

  if (!mongoose.Types.ObjectId.isValid(categoryId)) {
    return next(new CustomError("Invalid category ID", 400));
  }

  if (!validStock(stock)) return next(new CustomError("Stock must be a nonnegative integer", 400));
  const result = await uploadToCloudinary(req.file.buffer, `${process.env.FOLDER_CLOUD_NAME}/Product`);

  const product = await Product.create({
    name,
    description,
    price,
    stock: stock === undefined ? 0 : Number(stock),
    categoryId,
    slug: slugify(name, { lower: true }),
    image: {
      id: result.public_id,
      url: result.secure_url,
    },
  });

  res.status(201).json({
    success: true,
    data: product,
  });
});

////////////////////////////
// Get Products
////////////////////////////
const validStock = (stock) => stock === undefined || (
  (typeof stock === "number" || (typeof stock === "string" && /^\d+$/.test(stock))) &&
  Number.isSafeInteger(Number(stock)) && Number(stock) >= 0
);

const sorts = new Map([
  ["newest", { createdAt: -1, _id: -1 }],
  ["price-asc", { price: 1, _id: 1 }],
  ["price-desc", { price: -1, _id: 1 }],
]);

export const getProducts = asyncHandler(async (req, res, next) => {
  const { categoryId, search, sort = "newest", page = "1", limit = "20" } = req.query;
  const integer = (v, max) => typeof v === "string" && /^\d+$/.test(v) && Number(v) >= 1 && Number(v) <= max;
  if (!integer(page, 10000) || !integer(limit, 100) || !sorts.has(sort)) {
    return next(new CustomError("Invalid page, limit or sort", 400));
  }
  const filter = {};
  if (categoryId !== undefined) {
    if (typeof categoryId !== "string" || !mongoose.isObjectIdOrHexString(categoryId)) return next(new CustomError("Invalid category ID", 400));
    filter.categoryId = categoryId;
  }
  if (search !== undefined) {
    if (typeof search !== "string" || search.length > 80) return next(new CustomError("Search must be at most 80 characters", 400));
    const q = search.trim();
    if (q) {
      const literal = q.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
      filter.$or = ["name", "description"].map(k => ({ [k]: { $regex: literal, $options: "i" } }));
    }
  }
  const current = Number(page), size = Number(limit);
  const [products, total] = await Promise.all([
    Product.find(filter).sort(sorts.get(sort)).skip((current - 1) * size).limit(size).populate("categoryId", "name slug image"),
    Product.countDocuments(filter),
  ]);
  res.json({ success: true, results: products.length, pagination: { page: current, limit: size, total, pages: Math.ceil(total / size) }, data: products });
});

////////////////////////////
// Get Single Product
////////////////////////////
export const getProductById = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.productId)) {
    return next(new CustomError("Invalid product ID", 400));
  }

  const product = await Product.findById(req.params.productId).populate("categoryId", "name slug image");

  if (!product) {
    return next(new CustomError("Product not found!", 404));
  }

  res.status(200).json({
    success: true,
    data: product,
  });
});

////////////////////////////
// Update Product
////////////////////////////
export const updateProduct = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.productId)) {
    return next(new CustomError("Invalid product ID", 400));
  }

  const product = await Product.findById(req.params.productId);

  if (!product) {
    return next(new CustomError("Product not found!", 404));
  }

  const { name, description, price, categoryId, stock } = req.body;

  if (name) {
    product.name = name;
    product.slug = slugify(name, { lower: true });
  }
  if (description) product.description = description;
  if (price !== undefined) product.price = price;
  if (!validStock(stock)) return next(new CustomError("Stock must be a nonnegative integer", 400));
  if (stock !== undefined) product.stock = Number(stock);
  if (categoryId) {
      if (!mongoose.Types.ObjectId.isValid(categoryId)) {
        return next(new CustomError("Invalid category ID", 400));
      }
      product.categoryId = categoryId;
  }

  if (req.file) {
    if (product.image?.id) {
      await cloudinary.uploader.destroy(product.image.id);
    }

    const result = await uploadToCloudinary(req.file.buffer, `${process.env.FOLDER_CLOUD_NAME}/Product`);

    product.image = {
      id: result.public_id,
      url: result.secure_url,
    };
  }

  await product.save();

  res.status(200).json({
    success: true,
    data: product,
  });
});

////////////////////////////
// Delete Product
////////////////////////////
export const deleteProduct = asyncHandler(async (req, res, next) => {
  if (!mongoose.Types.ObjectId.isValid(req.params.productId)) {
    return next(new CustomError("Invalid product ID", 400));
  }

  const product = await Product.findById(req.params.productId);

  if (!product) {
    return next(new CustomError("Product not found!", 404));
  }

  if (product.image?.id) {
    await cloudinary.uploader.destroy(product.image.id);
  }

  await Product.findByIdAndDelete(req.params.productId);

  res.status(200).json({
    success: true,
    message: "Product deleted successfully",
  });
});
