import mongoose from "mongoose";
import CustomError from "../utils/customError.js";
import Order from "./order.schema.js";
import Product from "../Product/product.schema.js";
import asyncHandler from "../utils/asyncHandler.js";

////////////////////////////// User Controllers //////////////////////////////

// Create New Order
// POST /api/orders

export const createOrder = asyncHandler(async (req, res) => {
  const { orderItems, shippingAddress, paymentMethod } = req.body;

  if (!Array.isArray(orderItems) || orderItems.length === 0) {
    return res.status(400).json({ success: false, message: "An order needs at least one item" });
  }

  if (orderItems.length > 50) throw new CustomError("Too many order lines", 400);
  const quantities = new Map();
  for (const item of orderItems) {
    if (!mongoose.isObjectIdOrHexString(item?.productId) || !Number.isSafeInteger(item.quantity) || item.quantity < 1 || item.quantity > 1000) {
      throw new CustomError("Each order item needs a valid product ID and a positive integer quantity", 400);
    }
    const id = String(item.productId).toLowerCase();
    const total = (quantities.get(id) || 0) + item.quantity;
    if (total > 1000) throw new CustomError("Quantity per product cannot exceed 1000", 400);
    quantities.set(id, total);
  }

  // Keep reservation and creation atomic. MongoDB must be a replica set (or sharded).
  const order = await mongoose.connection.transaction(async (session) => {
    const items = [];
    for (const [productId, quantity] of [...quantities].sort()) {
      const product = await Product.findOneAndUpdate(
        { _id: productId, stock: { $gte: quantity } },
        { $inc: { stock: -quantity } },
        { session, returnDocument: "after" }
      );
      if (!product) {
        if (!(await Product.exists({ _id: productId }).session(session))) throw new CustomError("Product not found", 404);
        throw new CustomError("Insufficient stock", 409);
      }
      items.push({ productId: product._id, name: product.name, price: product.price, quantity, image: product.image.url });
    }
    const totalPrice = items.reduce((total, item) => total + item.price * item.quantity, 0);
    const [created] = await Order.create([{ user: req.user._id, orderItems: items, shippingAddress, paymentMethod, totalPrice, inventoryReserved: true }], { session });
    return created;
  });

  res.status(201).json({
    statusCode: 201,
    success: true,
    message: "Order created successfully",
    data: {
      orderId: order._id,
      status: order.status,
      totalPrice: order.totalPrice,
      paymentMethod: order.paymentMethod,
      shippingAddress: order.shippingAddress,
      orderItems: order.orderItems.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),
      createdAt: order.createdAt,
    },
  });
});

// Get My Orders
// GET /api/orders

export const getMyOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find({ user: req.user._id })
    .populate("orderItems.productId", "name price");

  res.status(200).json({
    statusCode: 200,
    success: true,
    message: "My orders fetched successfully",
    data: {
      results: orders.length,
      orders: orders.map((order) => ({
        orderId: order._id,
        status: order.status,
        totalPrice: order.totalPrice,
        paymentMethod: order.paymentMethod,
        shippingAddress: order.shippingAddress,
        orderItems: order.orderItems.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        createdAt: order.createdAt,
      })),
    },
  });
});

// Get Order By ID
// GET /api/orders/:id
export const getOrder = asyncHandler(async (req, res) => {
  const order = await Order.findById(req.params.id)
    .populate("user", "name email")
    .populate("orderItems.productId");

  if (!order) {
    return res.status(404).json({
      statusCode: 404,
      success: false,
      message: "Order not found",
    });
  }

  if (
    order.user._id.toString() !== req.user._id.toString() &&
    req.user.role !== "admin"
  ) {
    return res.status(403).json({
      statusCode: 403,
      success: false,
      message: "Not authorized to view this order",
    });
  }

  res.status(200).json({
    statusCode: 200,
    success: true,
    message: "Order fetched successfully",
    data: {
      orderId: order._id,

      user: {
        id: order.user._id,
        name: order.user.name,
        email: order.user.email,
      },

      status: order.status,
      totalPrice: order.totalPrice,
      paymentMethod: order.paymentMethod,
      shippingAddress: order.shippingAddress,

      orderItems: order.orderItems.map((item) => ({
        productId: item.productId,
        name: item.name,
        price: item.price,
        quantity: item.quantity,
        image: item.image,
      })),

      createdAt: order.createdAt,
    },
  });
});

////////////////////////////// Admin Controllers //////////////////////////////

// Get All Orders
// GET /api/orders/all

export const getOrders = asyncHandler(async (req, res) => {
  const orders = await Order.find()
    .populate("user", "name email")
    .populate("orderItems.productId", "name price");

  res.status(200).json({
    statusCode: 200,
    success: true,
    message: "Orders fetched successfully",
    data: {
      results: orders.length,
      orders: orders.map((order) => ({
        orderId: order._id,
        user: {
          id: order.user._id,
          name: order.user.name,
          email: order.user.email,
        },
        status: order.status,
        totalPrice: order.totalPrice,
        paymentMethod: order.paymentMethod,
        shippingAddress: order.shippingAddress,
        orderItems: order.orderItems.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        createdAt: order.createdAt,
      })),
    },
  });
});

// Get Orders By User ID
// GET /api/orders/user/:userId
export const getOrdersByUserId = asyncHandler(async (req, res) => {
  const { userId } = req.params;

  const orders = await Order.find({ user: userId })
    .populate("user", "name email")
    .populate("orderItems.productId", "name price");

  res.status(200).json({
    statusCode: 200,
    success: true,
    message: "User orders fetched successfully",
    data: {
      results: orders.length,
      orders: orders.map((order) => ({
        orderId: order._id,
        status: order.status,
        totalPrice: order.totalPrice,
        paymentMethod: order.paymentMethod,
        shippingAddress: order.shippingAddress,
        orderItems: order.orderItems.map((item) => ({
          productId: item.productId,
          name: item.name,
          price: item.price,
          quantity: item.quantity,
          image: item.image,
        })),
        createdAt: order.createdAt,
      })),
    },
  });
});

// Update Order Status
// PUT /api/orders/:id/status
const ORDER_TRANSITIONS = new Map([
  ["pending", new Set(["paid", "shipped", "cancelled"])],
  ["paid", new Set(["shipped", "cancelled"])],
  ["shipped", new Set(["delivered"])],
  ["delivered", new Set()],
  ["cancelled", new Set()],
]);

export const updateOrderStatus = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { status } = req.body;
  if (!mongoose.isObjectIdOrHexString(id) || !ORDER_TRANSITIONS.has(status)) {
    throw new CustomError("Invalid order ID or status", 400);
  }
  const order = await mongoose.connection.transaction(async session => {
    const found = await Order.findById(id).session(session);
    if (!found) throw new CustomError("Order not found", 404);
    if (found.status === status) return found;
    if (!ORDER_TRANSITIONS.get(found.status)?.has(status)) throw new CustomError("Order status transition is not allowed", 409);
    if (status === "cancelled" && found.inventoryReserved) {
      for (const item of found.orderItems) {
        await Product.updateOne({ _id: item.productId }, { $inc: { stock: item.quantity } }, { session });
      }
      found.inventoryReserved = false;
    }
    found.status = status;
    return found.save({ session });
  });
  res.json({ statusCode: 200, success: true, message: "Order status updated successfully", data: { orderId: order._id, status: order.status } });
});
