/**
 * Demo entrypoint for the public deployment.
 *
 * The demo runs its own MongoDB instance inside the service (mongodb-memory-server)
 * and seeds it with sample categories and products on every start, so the API can be
 * explored without an external database. Data is throwaway and resets on restart.
 */
import crypto from "crypto";
import { MongoMemoryServer } from "mongodb-memory-server";

process.env.JWT_SECRET ||= crypto.randomBytes(48).toString("hex");
process.env.JWT_REFRESH_SECRET ||= crypto.randomBytes(48).toString("hex");
process.env.NODE_ENV ||= "production";
process.env.EMAIL_PROVIDER ||= "console";
process.env.CORS_ORIGIN ||= "*";

const mongo = await MongoMemoryServer.create({
  instance: {
    dbName: "boro_bazar",
    wiredTigerCacheSizeGB: 0.25,
  },
});

process.env.MONGO_URI = mongo.getUri("boro_bazar");
console.log("[demo] embedded MongoDB started");

await import("./index.js");

const { default: Category } = await import("./Category/category.schema.js");
const { default: Product } = await import("./Product/product.schema.js");

const categories = [
  { name: "Electronics", slug: "electronics", image: { url: "https://placehold.co/600x400?text=Electronics", id: "demo-electronics" } },
  { name: "Fashion", slug: "fashion", image: { url: "https://placehold.co/600x400?text=Fashion", id: "demo-fashion" } },
  { name: "Home & Kitchen", slug: "home-kitchen", image: { url: "https://placehold.co/600x400?text=Home+%26+Kitchen", id: "demo-home" } },
  { name: "Beauty", slug: "beauty", image: { url: "https://placehold.co/600x400?text=Beauty", id: "demo-beauty" } },
  { name: "Sports", slug: "sports", image: { url: "https://placehold.co/600x400?text=Sports", id: "demo-sports" } },
];

const products = [
  { name: "Wireless Headphones", slug: "wireless-headphones", price: 1200, category: "electronics", description: "Over-ear Bluetooth headphones with active noise cancelling and 30 hours of playback." },
  { name: "Mechanical Keyboard", slug: "mechanical-keyboard", price: 950, category: "electronics", description: "Tenkeyless mechanical keyboard with hot-swappable switches and white backlight." },
  { name: "27-inch Monitor", slug: "27-inch-monitor", price: 4300, category: "electronics", description: "IPS 1440p monitor, 75Hz, with HDMI and DisplayPort inputs." },
  { name: "Cotton Overshirt", slug: "cotton-overshirt", price: 480, category: "fashion", description: "Relaxed-fit cotton overshirt with two chest pockets." },
  { name: "Canvas Sneakers", slug: "canvas-sneakers", price: 620, category: "fashion", description: "Low-top canvas sneakers with a rubber sole." },
  { name: "Ceramic Mug Set", slug: "ceramic-mug-set", price: 210, category: "home-kitchen", description: "Set of four 350ml stoneware mugs, dishwasher safe." },
  { name: "Chef Knife", slug: "chef-knife", price: 390, category: "home-kitchen", description: "20cm stainless steel chef knife with a full-tang handle." },
  { name: "Non-stick Frying Pan", slug: "non-stick-frying-pan", price: 340, category: "home-kitchen", description: "28cm aluminium frying pan with a non-stick coating." },
  { name: "Daily Moisturiser", slug: "daily-moisturiser", price: 180, category: "beauty", description: "Lightweight face moisturiser with SPF 15, 50ml." },
  { name: "Yoga Mat", slug: "yoga-mat", price: 260, category: "sports", description: "6mm non-slip exercise mat with a carry strap." },
  { name: "Adjustable Dumbbell", slug: "adjustable-dumbbell", price: 890, category: "sports", description: "20kg adjustable dumbbell with a quick-lock collar." },
  { name: "Water Bottle", slug: "water-bottle", price: 150, category: "sports", description: "750ml insulated stainless steel bottle, keeps drinks cold for 24 hours." },
];

async function seed() {
  try {
    for (const category of categories) {
      await Category.updateOne({ slug: category.slug }, { $setOnInsert: category }, { upsert: true });
    }
    const bySlug = new Map((await Category.find()).map((c) => [c.slug, c._id]));

    for (const product of products) {
      const categoryId = bySlug.get(product.category);
      if (!categoryId) continue;
      await Product.updateOne(
        { slug: product.slug },
        {
          $setOnInsert: {
            name: product.name,
            slug: product.slug,
            description: product.description,
            price: product.price,
            categoryId,
            image: {
              url: `https://placehold.co/600x400?text=${encodeURIComponent(product.name)}`,
              id: `demo-${product.slug}`,
            },
          },
        },
        { upsert: true }
      );
    }
    const [categoryCount, productCount] = await Promise.all([Category.countDocuments(), Product.countDocuments()]);
    console.log(`[demo] seeded ${categoryCount} categories and ${productCount} products`);
  } catch (error) {
    console.error("[demo] seeding failed:", error.message);
  }
}

seed();
