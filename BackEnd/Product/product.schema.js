import mongoose, { Schema, model } from "mongoose";

const productSchema = new Schema(
  {
    name: {
      type: String,
      required: true,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
    },
    description: {
      type: String,
      required: true,
    },
    price: {
      type: Number,
      required: true,
    },
    stock: { type: Number, default: 0, min: 0, validate: Number.isSafeInteger },
    image: {
      url: { type: String, required: true },
      id: { type: String, required: true },
    },
    categoryId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Category",
      required: true,
    },
  },
  { timestamps: true }
);

const Product =
  mongoose.models.Product || model("Product", productSchema);

export default Product;
