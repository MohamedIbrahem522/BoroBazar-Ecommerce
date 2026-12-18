import mongoose, { Schema, model } from "mongoose";

const reviewSchema = new Schema(
  {
    rating: {
      type: Number,
      required: true,
      min: 1,
      max: 5,
      validate: Number.isInteger,
    },
    comment: {
      type: String,
      required: true,
    },
    verifiedPurchase: { type: Boolean, default: false },
    reviewer: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
    },
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
  },
  { timestamps: true }
);

// Keep older reviews readable while enforcing one new review per buyer and product.
reviewSchema.index({ reviewer: 1, productId: 1 }, { unique: true, partialFilterExpression: { verifiedPurchase: true } });

const Review = mongoose.models.Review || model("Review", reviewSchema);

export default Review;
