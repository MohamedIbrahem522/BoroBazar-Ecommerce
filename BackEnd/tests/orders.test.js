import { api, startDb, stopDb, clearDb, makeUser, makeCategory, makeProduct } from "./helpers.js";
import Order from "../Orders/order.schema.js";

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

async function fixture() {
  const category = await makeCategory("Electronics");
  const product = await makeProduct(category._id, { name: "Headphones", price: 1200 });
  const buyer = await makeUser({ email: "buyer@example.com" });
  const other = await makeUser({ email: "other@example.com" });
  const admin = await makeUser({ email: "admin@example.com", role: "admin" });
  return { category, product, buyer, other, admin };
}

const orderBody = (productId, quantity = 2) => ({
  orderItems: [{ productId, quantity, price: 1 }],
  shippingAddress: { city: "Cairo", street: "12 El Nasr Street", phone: "+201000000000" },
  paymentMethod: "cash_on_delivery",
});

describe("POST /api/orders", () => {
  it("requires a signed-in user", async () => {
    const { product } = await fixture();
    const res = await api().post("/api/orders").send(orderBody(product._id));
    expect(res.status).toBe(401);
  });

  it("prices the order from the database, not from the request body", async () => {
    const { product, buyer } = await fixture();
    const res = await buyer.agent.post("/api/orders").send(orderBody(product._id, 2));
    expect(res.status).toBe(201);
    const order = await Order.findOne({ "orderItems.productId": product._id });
    expect(order.totalPrice).toBe(2400);
    expect(order.orderItems[0].price).toBe(1200);
  });

  it("rejects an order with no items", async () => {
    const { buyer } = await fixture();
    const res = await buyer.agent.post("/api/orders").send({ orderItems: [], shippingAddress: { city: "Cairo" } });
    expect(res.status).toBeGreaterThanOrEqual(400);
    expect(res.status).toBeLessThan(500);
  });
});

describe("reading orders", () => {
  it("returns only the caller's orders", async () => {
    const { product, buyer, other } = await fixture();
    await buyer.agent.post("/api/orders").send(orderBody(product._id, 1));
    await other.agent.post("/api/orders").send(orderBody(product._id, 3));
    const res = await buyer.agent.get("/api/orders");
    expect(res.status).toBe(200);
    const mine = Array.isArray(res.body.data) ? res.body.data : res.body.data.orders;
    expect(mine).toHaveLength(1);
    expect(mine[0].orderItems[0].quantity).toBe(1);
  });

  it("refuses another user's order with 403", async () => {
    const { product, buyer, other } = await fixture();
    await buyer.agent.post("/api/orders").send(orderBody(product._id, 1));
    const order = await Order.findOne({});
    const res = await other.agent.get("/api/orders/" + order._id);
    expect(res.status).toBe(403);
  });

  it("gives an admin every order and keeps a user out", async () => {
    const { product, buyer, admin } = await fixture();
    await buyer.agent.post("/api/orders").send(orderBody(product._id, 1));
    const asAdmin = await admin.agent.get("/api/orders/all");
    expect(asAdmin.status).toBe(200);
    const asUser = await buyer.agent.get("/api/orders/all");
    expect(asUser.status).toBe(403);
  });
});

it("decrements stock and refuses a purchase above what's left", async () => {
  const { product, buyer } = await fixture();
  expect((await buyer.agent.post("/api/orders").send(orderBody(product._id, 23))).status).toBe(201);
  expect((await buyer.agent.post("/api/orders").send(orderBody(product._id, 3))).status).toBe(409);
  const current = await api().get(`/api/products/${product._id}`);
  expect(current.body.data.stock).toBe(2);
  expect(await Order.countDocuments()).toBe(1);
});

it("rolls back all reservations if one line cannot be filled", async () => {
  const { product, buyer, category } = await fixture();
  const other = await makeProduct(category._id, { name: "Out of stock", stock: 0 });
  const body = orderBody(product._id, 1);
  body.orderItems.push({ productId: other._id, quantity: 1 });
  expect((await buyer.agent.post("/api/orders").send(body)).status).toBe(409);
  const current = await api().get(`/api/products/${product._id}`);
  expect(current.body.data.stock).toBe(25);
  expect(await Order.countDocuments()).toBe(0);
});

it("allows only valid transitions and restores reserved stock once on cancellation", async () => {
  const { product, buyer, admin } = await fixture();
  const created = await buyer.agent.post("/api/orders").send(orderBody(product._id, 2));
  expect(created.status).toBe(201);
  const url = `/api/orders/${created.body.data.orderId}/status`;
  expect((await admin.agent.put(url).send({ status: "delivered" })).status).toBe(409);
  expect((await admin.agent.put(url).send({ status: "cancelled" })).status).toBe(200);
  expect((await admin.agent.put(url).send({ status: "cancelled" })).status).toBe(200);
  expect((await admin.agent.put(url).send({ status: "shipped" })).status).toBe(409);
  expect((await api().get(`/api/products/${product._id}`)).body.data.stock).toBe(25);
});

it("restricts reviews to buyers with delivered orders and protects review ownership", async () => {
  const { product, buyer, other, admin } = await fixture();
  const data = { productId: String(product._id), rating: 5, comment: "Good quality" };
  expect((await api().post("/api/reviews").send(data)).status).toBe(401);
  const created = await buyer.agent.post("/api/orders").send(orderBody(product._id, 1));
  expect(created.status).toBe(201);
  expect((await buyer.agent.post("/api/reviews").send(data)).status).toBe(403);
  const url = `/api/orders/${created.body.data.orderId}/status`;
  expect((await admin.agent.put(url).send({ status: "shipped" })).status).toBe(200);
  expect((await admin.agent.put(url).send({ status: "delivered" })).status).toBe(200);
  expect((await other.agent.post("/api/reviews").send(data)).status).toBe(403);
  const review = await buyer.agent.post("/api/reviews").send(data);
  expect(review.status).toBe(201);
  expect(review.body.data.reviewer).toBe(String(buyer.user._id));
  expect(review.body.data.verifiedPurchase).toBe(true);
  expect((await buyer.agent.post("/api/reviews").send(data)).status).toBe(409);
  const item = `/api/reviews/${review.body.data._id}`;
  expect((await other.agent.patch(item).send({ rating: 1 })).status).toBe(403);
  expect((await buyer.agent.patch(item).send({ rating: 4 })).status).toBe(200);
  expect((await admin.agent.delete(item)).status).toBe(200);
});
