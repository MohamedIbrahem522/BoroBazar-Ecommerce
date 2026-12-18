import { api, startDb, stopDb, clearDb, makeCategory, makeProduct } from "./helpers.js";

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

describe("GET /api/categories", () => {
  it("returns an empty list when there is nothing", async () => {
    const res = await api().get("/api/categories");
    expect(res.status).toBe(200);
    expect(res.body.data).toEqual([]);
  });

  it("returns the categories", async () => {
    await makeCategory("Electronics");
    await makeCategory("Fashion");
    const res = await api().get("/api/categories");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.data.map((c) => c.name).sort()).toEqual(["Electronics", "Fashion"]);
  });
});

describe("GET /api/products", () => {
  it("returns products with their category populated", async () => {
    const category = await makeCategory("Electronics");
    await makeProduct(category._id, { name: "Headphones", price: 1200 });
    await makeProduct(category._id, { name: "Keyboard", price: 950 });
    const res = await api().get("/api/products");
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(2);
    const first = res.body.data[0];
    expect(first.categoryId.name).toBe("Electronics");
    expect(typeof first.price).toBe("number");
  });

  it("filters by categoryId", async () => {
    const electronics = await makeCategory("Electronics");
    const fashion = await makeCategory("Fashion");
    await makeProduct(electronics._id, { name: "Headphones" });
    await makeProduct(fashion._id, { name: "Overshirt" });
    const res = await api().get("/api/products?categoryId=" + fashion._id);
    expect(res.status).toBe(200);
    expect(res.body.data).toHaveLength(1);
    expect(res.body.data[0].name).toBe("Overshirt");
  });

  it("returns one product by id", async () => {
    const category = await makeCategory("Electronics");
    const product = await makeProduct(category._id, { name: "Headphones" });
    const res = await api().get("/api/products/" + product._id);
    expect(res.status).toBe(200);
    expect(res.body.data.name).toBe("Headphones");
  });

  it("answers 404 for an id that does not exist", async () => {
    const res = await api().get("/api/products/64b7f9b2c1234567890abcde");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });

  it("answers 400 for an id that is not an ObjectId", async () => {
    const res = await api().get("/api/products/not-an-id");
    expect(res.status).toBe(400);
  });
});

describe("unknown routes", () => {
  it("answers 404 with JSON, not HTML", async () => {
    const res = await api().get("/api/does-not-exist");
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
  });
});

it("serves the OpenAPI spec at /docs", async () => {
  const res = await api().get("/docs");
  expect(res.status).toBe(200);
  expect(res.headers["content-type"]).toMatch(/application\/yaml/);
  expect(res.text).toContain("openapi: 3.0.3");
});

it("searches literally and paginates consistently by price", async () => {
  const category = await makeCategory();
  await makeProduct(category._id, { name: "Alpha [case]", price: 100 });
  await makeProduct(category._id, { name: "Beta [case]", price: 200 });
  await makeProduct(category._id, { name: "Other", price: 1 });
  const res = await api().get("/api/products").query({ search: "[CASE]", sort: "price-desc", limit: 1, page: 2 });
  expect(res.status).toBe(200);
  expect(res.body.pagination).toEqual({ page: 2, limit: 1, total: 2, pages: 2 });
  expect(res.body.data.map(p => p.name)).toEqual(["Alpha [case]"]);
  expect((await api().get("/api/products?limit=101")).status).toBe(400);
});
