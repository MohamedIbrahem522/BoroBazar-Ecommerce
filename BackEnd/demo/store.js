/**
 * In-memory data layer for the hosted demo.
 *
 * The real API talks to MongoDB through the Mongoose models in Category/, Product/,
 * User/, Reviews/ and Orders/. Vercel's free tier has no MongoDB, so the demo app
 * serves the same response shapes from this store instead. It is seeded once when
 * the module loads and anything written to it lives only as long as the instance.
 */
const hex = (n) => n.toString(16).padStart(2, "0");

let counter = 0;
const newId = () => {
  counter += 1;
  const stamp = Math.floor(Date.now() / 1000).toString(16).padStart(8, "0");
  const rest = (counter + Math.floor(Math.random() * 1e6)).toString(16).padStart(16, "0").slice(-16);
  return stamp + rest;
};

const slugify = (value) =>
  String(value).toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");

const placeholder = (text) => `https://placehold.co/600x400?text=${encodeURIComponent(text)}`;

const seedCategories = [
  { name: "Electronics", image: "Electronics" },
  { name: "Fashion", image: "Fashion" },
  { name: "Home & Kitchen", image: "Home & Kitchen" },
  { name: "Beauty", image: "Beauty" },
  { name: "Sports", image: "Sports" },
];

const seedProducts = [
  ["Wireless Headphones", "Electronics", 1200, "Over-ear Bluetooth headphones with active noise cancelling and 30 hours of playback.", 14],
  ["Mechanical Keyboard", "Electronics", 950, "Tenkeyless mechanical keyboard with hot-swappable switches and white backlight.", 7],
  ["27-inch Monitor", "Electronics", 4300, "IPS 1440p monitor, 75Hz, with HDMI and DisplayPort inputs.", 3],
  ["Cotton Overshirt", "Fashion", 480, "Relaxed-fit cotton overshirt with two chest pockets.", 9],
  ["Canvas Sneakers", "Fashion", 620, "Low-top canvas sneakers with a rubber sole.", 22],
  ["Ceramic Mug Set", "Home & Kitchen", 210, "Set of four 350ml stoneware mugs, dishwasher safe.", 31],
  ["Chef Knife", "Home & Kitchen", 390, "20cm stainless steel chef knife with a full-tang handle.", 6],
  ["Non-stick Frying Pan", "Home & Kitchen", 340, "28cm aluminium frying pan with a non-stick coating.", 12],
  ["Daily Moisturiser", "Beauty", 180, "Lightweight face moisturiser with SPF 15, 50ml.", 18],
  ["Yoga Mat", "Sports", 260, "6mm non-slip exercise mat with a carry strap.", 25],
  ["Adjustable Dumbbell", "Sports", 890, "20kg adjustable dumbbell with a quick-lock collar.", 4],
  ["Water Bottle", "Sports", 150, "750ml insulated stainless steel bottle, keeps drinks cold for 24 hours.", 40],
];

const now = () => new Date().toISOString();

const categories = [];
const products = [];

for (const entry of seedCategories) {
  categories.push({
    _id: newId(),
    name: entry.name,
    slug: slugify(entry.name),
    image: { url: placeholder(entry.image), id: `demo-${slugify(entry.name)}` },
    createdAt: now(),
    updatedAt: now(),
  });
}

for (const [name, categoryName, price, description, stock] of seedProducts) {
  const category = categories.find((c) => c.name === categoryName);
  products.push({
    _id: newId(),
    name,
    slug: slugify(name),
    description,
    price,
    stock,
    image: { url: placeholder(name), id: `demo-${slugify(name)}` },
    categoryId: category._id,
    createdAt: now(),
    updatedAt: now(),
  });
}

const publicCategory = (category) => ({ ...category });

const publicProduct = (product) => {
  const category = categories.find((c) => c._id === product.categoryId);
  return {
    ...product,
    categoryId: category
      ? { _id: category._id, name: category.name, slug: category.slug, image: category.image }
      : product.categoryId,
  };
};

export const store = {
  seededAt: now(),
  listCategories: () => categories.map(publicCategory),

  createCategory: ({ name }) => {
    const trimmed = String(name || "").trim();
    if (!trimmed) return { error: { status: 400, message: "Category name is required!" } };
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      return { error: { status: 409, message: `Duplicate value for name` } };
    }
    const category = {
      _id: newId(),
      name: trimmed,
      slug: slugify(trimmed),
      image: { url: placeholder(trimmed), id: `demo-${slugify(trimmed)}` },
      createdAt: now(),
      updatedAt: now(),
    };
    categories.push(category);
    return { category: publicCategory(category) };
  },

  listProducts: (filter = {}) => {
    const list = filter.categoryId
      ? products.filter((p) => p.categoryId === filter.categoryId)
      : products;
    return list.map(publicProduct);
  },

  getProduct: (id) => {
    const product = products.find((p) => p._id === id);
    return product ? publicProduct(product) : null;
  },

  createProduct: ({ name, description, price, categoryId, stock }) => {
    if (!name || !description || price === undefined || !categoryId) {
      return { error: { status: 400, message: "Please provide all required fields (name, description, price, categoryId)" } };
    }
    const category = categories.find((c) => c._id === categoryId);
    if (!category) return { error: { status: 400, message: "Invalid category ID" } };
    const product = {
      _id: newId(),
      name: String(name).trim(),
      slug: slugify(name),
      description: String(description),
      price: Number(price),
      stock: stock === undefined || stock === null || stock === "" ? 25 : Number(stock),
      image: { url: placeholder(name), id: `demo-${slugify(name)}` },
      categoryId: category._id,
      createdAt: now(),
      updatedAt: now(),
    };
    products.push(product);
    return { product: publicProduct(product) };
  },

  counts: () => ({ categories: categories.length, products: products.length }),
};
