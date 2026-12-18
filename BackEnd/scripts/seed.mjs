import mongoose from "mongoose";
import Category from "../Category/category.schema.js";
import Product from "../Product/product.schema.js";
import User from "../User/user.schema.js";
import { store } from "../demo/store.js";

const uri = process.env.MONGO_URI;
if (process.env.LOCAL_SEED !== "1" || process.env.NODE_ENV === "production" || !uri) {
  throw new Error("Seeding requires LOCAL_SEED=1 and an explicit local MongoDB URI");
}
const target = new URL(uri);
if (target.protocol !== "mongodb:" || !["mongo", "127.0.0.1", "localhost"].includes(target.hostname) || target.pathname !== "/boro_bazar_local_demo") {
  throw new Error("Refusing to seed a non-local or unrecognized database");
}

try {
  await mongoose.connect(uri);
  await Promise.all([Category.init(), Product.init(), User.init()]);
  const categories = new Map();
  for (const { _id, name, slug, image } of store.listCategories()) {
    const doc = await Category.findOneAndUpdate({ slug }, { $setOnInsert: { name, slug, image } }, { upsert: true, returnDocument: 'after' });
    categories.set(_id, doc._id);
  }
  for (const { name, slug, description, price, image, categoryId, stock } of store.listProducts()) {
    await Product.updateOne({ slug }, { $setOnInsert: { name, slug, description, price, stock, image, categoryId: categories.get(categoryId._id) } }, { upsert: true });
  }
  const email = "buyer@example.com";
  if (!(await User.exists({ email }))) {
    await User.create({ name: "Local Demo Buyer", email, password: "local-test-password", role: "user", isVerified: true });
  }
  console.log("Seed ready: sample catalogue and disposable local buyer");
} finally {
  await mongoose.disconnect();
}
