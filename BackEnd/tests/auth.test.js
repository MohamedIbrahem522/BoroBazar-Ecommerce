import { api, startDb, stopDb, clearDb, makeUser } from "./helpers.js";

beforeAll(startDb);
afterAll(stopDb);
beforeEach(clearDb);

describe("POST /api/auth/signup", () => {
  it("creates an account and never returns the password", async () => {
    const res = await api().post("/api/auth/signup").send({
      name: "New Person",
      email: "New@Example.com",
      password: "Password123",
    });
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.user.email).toBe("new@example.com");
    expect(res.body.data.user.password).toBeUndefined();
    expect(res.headers["set-cookie"].join(";")).toContain("accessToken=");
  });

  it("rejects a password shorter than 8 characters", async () => {
    const res = await api().post("/api/auth/signup").send({ name: "Short", email: "s@example.com", password: "short" });
    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
  });

  it("rejects a duplicate email with 409", async () => {
    await makeUser({ email: "taken@example.com" });
    const res = await api().post("/api/auth/signup").send({ name: "Second", email: "taken@example.com", password: "Password123" });
    expect(res.status).toBe(409);
  });
});

describe("POST /api/auth/login", () => {
  it("signs in with email and password only", async () => {
    await makeUser({ email: "sara@example.com", password: "Password123" });
    const res = await api().post("/api/auth/login").send({ email: "sara@example.com", password: "Password123" });
    expect(res.status).toBe(200);
    expect(res.body.data.user.email).toBe("sara@example.com");
    expect(res.body.data.user.password).toBeUndefined();
    const cookies = res.headers["set-cookie"].join(";");
    expect(cookies).toContain("accessToken=");
    expect(cookies).toContain("refreshToken=");
  });

  it("rejects a wrong password with 401", async () => {
    await makeUser({ email: "sara@example.com", password: "Password123" });
    const res = await api().post("/api/auth/login").send({ email: "sara@example.com", password: "WrongPassword" });
    expect(res.status).toBe(401);
  });

  it("rejects an unknown email with 401", async () => {
    const res = await api().post("/api/auth/login").send({ email: "nobody@example.com", password: "Password123" });
    expect(res.status).toBe(401);
  });
});

describe("protected routes", () => {
  it("answers 401 without a token", async () => {
    const res = await api().get("/api/auth/profile");
    expect(res.status).toBe(401);
  });

  it("returns the signed-in user with the access cookie", async () => {
    const { agent, user } = await makeUser({ email: "me@example.com" });
    const res = await agent.get("/api/auth/profile");
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe(user.email);
  });

  it("rejects a tampered token", async () => {
    const res = await api().get("/api/auth/profile").set("Cookie", "accessToken=not.a.real.token");
    expect(res.status).toBe(401);
  });
});

describe("refresh and logout", () => {
  it("issues new cookies from the refresh token", async () => {
    const { agent } = await makeUser({ email: "me@example.com" });
    const res = await agent.post("/api/auth/refresh-token");
    expect(res.status).toBe(200);
    expect(res.headers["set-cookie"].join(";")).toContain("accessToken=");
  });

  it("clears the session on logout", async () => {
    const { agent } = await makeUser({ email: "me@example.com" });
    const res = await agent.post("/api/auth/logout");
    expect(res.status).toBe(200);
  });
});
