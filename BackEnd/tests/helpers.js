import { MongoMemoryReplSet } from "mongodb-memory-server";
import mongoose from "mongoose";
import request from "supertest";
import app from "../app.js";
import User from "../User/user.schema.js";
import Category from "../Category/category.schema.js";
import Product from "../Product/product.schema.js";
import Review from "../Reviews/review.schema.js";

let memoryServer = null;

export const api = () => request(app);

export async function startDb() {
  memoryServer = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  await mongoose.connect(memoryServer.getUri("boro_bazar_test"));
  await Review.init();
}

export async function stopDb() {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
  memoryServer = null;
}

export async function clearDb() {
  const collections = await mongoose.connection.db.collections();
  for (const collection of collections) await collection.deleteMany({});
}

/** Creates a user straight in the database and returns it with a signed-in agent. */
export async function makeUser(overrides = {}) {
  const user = await User.create({
    name: overrides.name || "Test User",
    email: overrides.email || "test@example.com",
    password: overrides.password || "Password123",
    authProvider: "local",
    role: overrides.role || "user",
    isVerified: true,
  });
  const agent = request.agent(app);
  const res = await agent
    .post("/api/auth/login")
    .send({ email: user.email, password: overrides.password || "Password123", name: user.name });
  return { user, agent, loginRes: res };
}

export async function makeCategory(name = "Electronics") {
  return Category.create({
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    image: { url: "https://placehold.co/600x400?text=" + encodeURIComponent(name), id: "img-" + name },
  });
}

export async function makeProduct(categoryId, overrides = {}) {
  const name = overrides.name || "Wireless Headphones";
  return Product.create({
    name,
    slug: name.toLowerCase().replace(/[^a-z0-9]+/g, "-"),
    description: overrides.description || "Over-ear Bluetooth headphones.",
    price: overrides.price === undefined ? 1200 : overrides.price,
    image: { url: "https://placehold.co/600x400?text=" + encodeURIComponent(name), id: "img-" + name },
    categoryId,
    stock: overrides.stock ?? 25,
  });
}
