/**
 * In-memory data layer for the hosted demo.
 *
 * The real API talks to MongoDB through the Mongoose models in Category/, Product/,
 * User/, Reviews/ and Orders/. Vercel's free tier has no MongoDB, so the demo serves
 * the same routes and response shapes from this store instead. It is seeded once
 * when the module loads, and anything written to it lives only as long as the
 * function instance.
 */
import { hashPassword } from "./auth.js";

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
const now = () => new Date().toISOString();
const fail = (status, message) => ({ error: { status, message } });

/* ------------------------------------------------------------------ seed --- */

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

const categories = [];
const products = [];
const users = [];
const reviews = [];
const orders = [];
const otpCodes = new Map();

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

users.push({
  _id: newId(),
  name: "Demo Admin",
  email: "admin@borobazar.dev",
  password: hashPassword("Admin123!"),
  role: "admin",
  phone: "+201000000001",
  verified: true,
  createdAt: now(),
  updatedAt: now(),
});

users.push({
  _id: newId(),
  name: "Sara Hassan",
  email: "sara@example.com",
  password: hashPassword("User1234!"),
  role: "user",
  phone: "+201000000002",
  verified: true,
  createdAt: now(),
  updatedAt: now(),
});

const sara = users[1];

reviews.push(
  {
    _id: newId(),
    productId: products[0]._id,
    reviewerName: sara.name,
    rating: 5,
    comment: "The noise cancelling is better than I expected for the price.",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    _id: newId(),
    productId: products[0]._id,
    reviewerName: "Omar Fathy",
    rating: 4,
    comment: "Comfortable for long calls, the case is a bit bulky.",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    _id: newId(),
    productId: products[3]._id,
    reviewerName: sara.name,
    rating: 5,
    comment: "True to size and the cotton feels heavy in a good way.",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    _id: newId(),
    productId: products[5]._id,
    reviewerName: "Nour Adel",
    rating: 4,
    comment: "Four mugs, none chipped after three months of daily use.",
    createdAt: now(),
    updatedAt: now(),
  }
);

orders.push(
  {
    _id: newId(),
    userId: sara._id,
    orderItems: [
      { productId: products[0]._id, name: products[0].name, price: products[0].price, quantity: 1 },
      { productId: products[5]._id, name: products[5].name, price: products[5].price, quantity: 2 },
    ],
    totalPrice: products[0].price + products[5].price * 2,
    shippingAddress: { city: "Cairo", street: "12 El Nasr Street", phone: "+201000000002" },
    paymentMethod: "cash_on_delivery",
    status: "pending",
    createdAt: now(),
    updatedAt: now(),
  },
  {
    _id: newId(),
    userId: users[0]._id,
    orderItems: [{ productId: products[9]._id, name: products[9].name, price: products[9].price, quantity: 1 }],
    totalPrice: products[9].price,
    shippingAddress: { city: "Giza", street: "5 Dokki Street", phone: "+201000000001" },
    paymentMethod: "card",
    status: "delivered",
    createdAt: now(),
    updatedAt: now(),
  }
);

/* ------------------------------------------------------------ projections -- */

const publicUser = (u) => {
  if (!u) return null;
  const { password, ...rest } = u;
  return { ...rest };
};

const publicCategory = (c) => ({ ...c });

const publicProduct = (p) => {
  const category = categories.find((c) => c._id === p.categoryId);
  return {
    ...p,
    categoryId: category
      ? { _id: category._id, name: category.name, slug: category.slug, image: category.image }
      : p.categoryId,
  };
};

const publicReview = (r) => {
  const product = products.find((p) => p._id === r.productId);
  return { ...r, productId: product ? { _id: product._id, name: product.name } : r.productId };
};

const publicOrder = (o) => {
  const owner = users.find((u) => u._id === o.userId);
  return { ...o, user: owner ? { _id: owner._id, name: owner.name, email: owner.email } : null };
};

/* ------------------------------------------------------------------- store -- */

export const store = {
  seededAt: now(),
  counts: () => ({
    categories: categories.length,
    products: products.length,
    users: users.length,
    reviews: reviews.length,
    orders: orders.length,
  }),

  /* categories */
  listCategories: () => categories.map(publicCategory),
  findCategory: (id) => categories.find((c) => c._id === id) || null,

  createCategory: ({ name, image } = {}) => {
    const trimmed = String(name || "").trim();
    if (!trimmed) return fail(400, "Category name is required!");
    if (categories.some((c) => c.name.toLowerCase() === trimmed.toLowerCase())) {
      return fail(409, "Duplicate value for name");
    }
    const category = {
      _id: newId(),
      name: trimmed,
      slug: slugify(trimmed),
      image: {
        url: image && image.url ? String(image.url) : placeholder(trimmed),
        id: image && image.id ? String(image.id) : `demo-${slugify(trimmed)}`,
      },
      createdAt: now(),
      updatedAt: now(),
    };
    categories.push(category);
    return { category: publicCategory(category) };
  },

  updateCategory: (id, body = {}) => {
    const category = categories.find((c) => c._id === id);
    if (!category) return fail(404, "Category not found");
    if (body.name !== undefined) {
      const trimmed = String(body.name).trim();
      if (!trimmed) return fail(400, "Category name is required!");
      const clash = categories.some((c) => c._id !== id && c.name.toLowerCase() === trimmed.toLowerCase());
      if (clash) return fail(409, "Duplicate value for name");
      category.name = trimmed;
      category.slug = slugify(trimmed);
    }
    if (body.image && body.image.url) {
      category.image = { url: String(body.image.url), id: String(body.image.id || "demo-upload") };
    }
    category.updatedAt = now();
    return { category: publicCategory(category) };
  },

  deleteCategory: (id) => {
    const index = categories.findIndex((c) => c._id === id);
    if (index === -1) return fail(404, "Category not found");
    if (products.some((p) => p.categoryId === id)) {
      return fail(400, "This category still has products. Move or delete them first.");
    }
    categories.splice(index, 1);
    return { deleted: id };
  },

  /* products */
  listProducts: (filter = {}) => {
    let list = products;
    if (filter.categoryId) list = list.filter((p) => p.categoryId === filter.categoryId);
    return list.map(publicProduct);
  },

  getProduct: (id) => {
    const product = products.find((p) => p._id === id);
    return product ? publicProduct(product) : null;
  },

  createProduct: ({ name, description, price, categoryId, stock, image } = {}) => {
    if (!name || !description || price === undefined || !categoryId) {
      return fail(400, "Please provide all required fields (name, description, price, categoryId)");
    }
    const category = categories.find((c) => c._id === categoryId);
    if (!category) return fail(400, "Invalid category ID");
    const product = {
      _id: newId(),
      name: String(name).trim(),
      slug: slugify(name),
      description: String(description),
      price: Number(price),
      stock: stock === undefined || stock === null || stock === "" ? 25 : Number(stock),
      image: {
        url: image && image.url ? String(image.url) : placeholder(name),
        id: image && image.id ? String(image.id) : `demo-${slugify(name)}`,
      },
      categoryId: category._id,
      createdAt: now(),
      updatedAt: now(),
    };
    products.push(product);
    return { product: publicProduct(product) };
  },

  updateProduct: (id, body = {}) => {
    const product = products.find((p) => p._id === id);
    if (!product) return fail(404, "Product not found!");
    if (body.name !== undefined) {
      product.name = String(body.name).trim();
      product.slug = slugify(body.name);
    }
    if (body.description !== undefined) product.description = String(body.description);
    if (body.price !== undefined) product.price = Number(body.price);
    if (body.stock !== undefined) product.stock = Number(body.stock);
    if (body.categoryId !== undefined) {
      if (!categories.some((c) => c._id === body.categoryId)) return fail(400, "Invalid category ID");
      product.categoryId = body.categoryId;
    }
    if (body.image && body.image.url) {
      product.image = { url: String(body.image.url), id: String(body.image.id || "demo-upload") };
    }
    product.updatedAt = now();
    return { product: publicProduct(product) };
  },

  deleteProduct: (id) => {
    const index = products.findIndex((p) => p._id === id);
    if (index === -1) return fail(404, "Product not found!");
    products.splice(index, 1);
    return { deleted: id };
  },

  /* users */
  listUsers: () => users.map(publicUser),
  findUserById: (id) => publicUser(users.find((u) => u._id === id) || null),
  findUserByEmail: (email) =>
    publicUser(users.find((u) => u.email.toLowerCase() === String(email || "").toLowerCase()) || null),
  rawUser: (id) => users.find((u) => u._id === id) || null,

  createUser: ({ name, email, password, role, phone } = {}) => {
    if (!name || !email || !password) return fail(400, "name, email and password are required");
    if (users.some((u) => u.email.toLowerCase() === String(email).toLowerCase())) {
      return fail(409, "An account with this email already exists");
    }
    const user = {
      _id: newId(),
      name: String(name).trim(),
      email: String(email).trim().toLowerCase(),
      password: hashPassword(password),
      role: role === "admin" ? "admin" : "user",
      phone: phone ? String(phone) : "",
      verified: false,
      createdAt: now(),
      updatedAt: now(),
    };
    users.push(user);
    return { user: publicUser(user) };
  },

  updateUser: (id, body = {}) => {
    const user = users.find((u) => u._id === id);
    if (!user) return fail(404, "User not found");
    if (body.name !== undefined) user.name = String(body.name);
    if (body.phone !== undefined) user.phone = String(body.phone);
    if (body.profilePicture !== undefined) user.profilePicture = String(body.profilePicture);
    if (body.addresses !== undefined) user.addresses = body.addresses;
    if (body.role === "admin" || body.role === "user") user.role = body.role;
    user.updatedAt = now();
    return { user: publicUser(user) };
  },

  setPassword: (id, password) => {
    const user = users.find((u) => u._id === id);
    if (!user) return fail(404, "User not found");
    if (!password || String(password).length < 6) return fail(400, "Password must be at least 6 characters");
    user.password = hashPassword(password);
    user.updatedAt = now();
    return { user: publicUser(user) };
  },

  markVerified: (email) => {
    const user = store.findUserByEmail(email);
    if (!user) return fail(404, "User not found");
    user.verified = true;
    user.updatedAt = now();
    return { user: publicUser(user) };
  },

  deleteUser: (id) => {
    const index = users.findIndex((u) => u._id === id);
    if (index === -1) return fail(404, "User not found");
    users.splice(index, 1);
    return { deleted: id };
  },

  /* one-time codes, kept in memory like everything else */
  setOtp: (email, code, purpose) => {
    otpCodes.set(String(email).toLowerCase(), { code, purpose, expiresAt: Date.now() + 10 * 60 * 1000 });
  },
  readOtp: (email) => otpCodes.get(String(email).toLowerCase()) || null,
  clearOtp: (email) => otpCodes.delete(String(email).toLowerCase()),

  /* reviews */
  listReviews: (filter = {}) => {
    let list = reviews;
    if (filter.productId) list = list.filter((r) => r.productId === filter.productId);
    return list.map(publicReview);
  },

  createReview: ({ rating, comment, reviewerName, productId } = {}) => {
    if (rating === undefined || !comment || !productId) {
      return fail(400, "rating, comment and productId are required");
    }
    if (!products.some((p) => p._id === productId)) return fail(400, "Invalid product ID");
    const review = {
      _id: newId(),
      productId,
      reviewerName: reviewerName ? String(reviewerName) : "Anonymous",
      rating: Number(rating),
      comment: String(comment),
      createdAt: now(),
      updatedAt: now(),
    };
    reviews.push(review);
    return { review: publicReview(review) };
  },

  updateReview: (id, body = {}) => {
    const review = reviews.find((r) => r._id === id);
    if (!review) return fail(404, "Review not found");
    if (body.rating !== undefined) review.rating = Number(body.rating);
    if (body.comment !== undefined) review.comment = String(body.comment);
    review.updatedAt = now();
    return { review: publicReview(review) };
  },

  deleteReview: (id) => {
    const index = reviews.findIndex((r) => r._id === id);
    if (index === -1) return fail(404, "Review not found");
    reviews.splice(index, 1);
    return { deleted: id };
  },

  /* orders */
  listOrders: () => orders.map(publicOrder),
  listOrdersByUser: (userId) => orders.filter((o) => o.userId === userId).map(publicOrder),
  getOrder: (id) => {
    const order = orders.find((o) => o._id === id);
    return order ? publicOrder(order) : null;
  },

  createOrder: ({ orderItems, shippingAddress, paymentMethod } = {}, user) => {
    if (!Array.isArray(orderItems) || orderItems.length === 0) {
      return fail(400, "orderItems is required and cannot be empty");
    }
    if (!shippingAddress || !shippingAddress.city) return fail(400, "shippingAddress with a city is required");
    const items = [];
    for (const item of orderItems) {
      const product = products.find((p) => p._id === item.productId);
      if (!product) return fail(400, "Invalid product ID in orderItems: " + item.productId);
      const quantity = Number(item.quantity || 1);
      if (quantity < 1) return fail(400, "Quantity must be at least 1");
      items.push({ productId: product._id, name: product.name, price: product.price, quantity });
    }
    const order = {
      _id: newId(),
      userId: user._id,
      orderItems: items,
      totalPrice: items.reduce((sum, item) => sum + item.price * item.quantity, 0),
      shippingAddress,
      paymentMethod: paymentMethod || "cash_on_delivery",
      status: "pending",
      createdAt: now(),
      updatedAt: now(),
    };
    orders.push(order);
    return { order: publicOrder(order) };
  },

  updateOrderStatus: (id, status) => {
    const allowed = ["pending", "confirmed", "shipped", "delivered", "cancelled"];
    if (!allowed.includes(status)) {
      return fail(400, "Invalid status value. Use one of: " + allowed.join(", "));
    }
    const order = orders.find((o) => o._id === id);
    if (!order) return fail(404, "Order not found");
    order.status = status;
    order.updatedAt = now();
    return { order: publicOrder(order) };
  },

  /* uploads: the demo stores the reference, not the bytes */
  createUpload: (filename, dataUrl) => ({
    url: dataUrl || placeholder(filename || "upload"),
    id: "demo-upload-" + newId(),
  }),
};
