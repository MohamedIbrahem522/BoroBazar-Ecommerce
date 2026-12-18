import Review from "./review.schema.js";
import Order from "../Orders/order.schema.js";
import CustomError from "../utils/customError.js";
import mongoose from "mongoose";
import asyncHandler from "../utils/asyncHandler.js";

function fields(body, required) {
  const data = {};
  if (required || body.rating !== undefined) {
    if (!Number.isInteger(body.rating) || body.rating < 1 || body.rating > 5) throw new CustomError("Rating must be an integer from 1 to 5", 400);
    data.rating = body.rating;
  }
  if (required || body.comment !== undefined) {
    if (typeof body.comment !== "string" || !body.comment.trim() || body.comment.length > 2000) throw new CustomError("Comment must be 1 to 2000 characters", 400);
    data.comment = body.comment.trim();
  }
  return data;
}

export const createReview = asyncHandler(async (req, res) => {
  const { productId } = req.body;
  if (!mongoose.isObjectIdOrHexString(productId)) throw new CustomError("Invalid product ID", 400);
  const input = fields(req.body, true);
  const buyer = req.user._id;
  if (!(await Order.exists({ user: buyer, status: "delivered", "orderItems.productId": productId }))) {
    throw new CustomError("You can only review a product from one of your delivered orders", 403);
  }
  const review = await Review.create({ ...input, productId, reviewer: buyer, verifiedPurchase: true });
  res.status(201).json({ success: true, data: review });
});

export const getReviews = asyncHandler(async (req, res) => {
  const { productId } = req.query;
  if (productId !== undefined && !mongoose.isObjectIdOrHexString(productId)) throw new CustomError("Invalid product ID", 400);
  const reviews = await Review.find(productId ? { productId } : {}).populate("reviewer", "name");
  res.json({ success: true, results: reviews.length, data: reviews });
});

async function ownedReview(req, adminMayDelete = false) {
  const id = req.params.reviewId;
  if (!mongoose.isObjectIdOrHexString(id)) throw new CustomError("Invalid review ID", 400);
  const review = await Review.findById(id);
  if (!review) throw new CustomError("Review not found", 404);
  if (String(review.reviewer) !== String(req.user._id) && !(adminMayDelete && req.user.role === "admin")) {
    throw new CustomError("You cannot change another buyer's review", 403);
  }
  return review;
}

export const updateReview = asyncHandler(async (req, res) => {
  const review = await ownedReview(req);
  review.set(fields(req.body, false));
  await review.save();
  res.json({ success: true, data: review });
});

export const deleteReview = asyncHandler(async (req, res) => {
  const review = await ownedReview(req, true);
  await review.deleteOne();
  res.json({ success: true, message: "Review deleted successfully" });
});
