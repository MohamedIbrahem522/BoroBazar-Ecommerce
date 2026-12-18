import request from "supertest";
import app from "../demo/app.js";

it("isolates demo writes and sessions between two visitors", async () => {
  const first = request.agent(app);
  const second = request.agent(app);
  await first.get("/health").expect(200);
  await second.get("/health").expect(200);
  await first.post("/api/categories").send({ name: "Only visible here" }).expect(201);
  expect((await first.get("/api/categories")).body.results).toBe(6);
  expect((await second.get("/api/categories")).body.results).toBe(5);
  await first.get("/api/auth/profile").expect(401);
  const login = await first.post("/api/auth/login").send({ email: "admin@borobazar.example", password: "Admin123!" }).expect(200);
  const header = "Bearer " + login.body.accessToken;
  await first.get("/api/auth/profile").set("Authorization", header).expect(200);
  await second.get("/api/auth/profile").set("Authorization", header).expect(401);
  const google = await first.post("/api/auth/google").send({}).expect(200);
  expect(google.body.user.role).toBe("user");
  expect(google.body.simulated).toBe(true);
});
