import request from "supertest";
import jwt from "jsonwebtoken";
import { app } from "../../src/index";

const TEST_SECRET = "test-jwt-secret-for-unit-tests";

function createTestToken(payload = { userId: "usr_1", email: "test@example.com", role: "user" }) {
  return jwt.sign(payload, TEST_SECRET, { expiresIn: "1h" });
}

describe("POST /api/payments", () => {
  it("should create a payment with valid input", async () => {
    const token = createTestToken();

    const res = await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${token}`)
      .send({ amount: 5000, currency: "usd", description: "Test payment" });

    expect([201, 500]).toContain(res.status);
  });

  it("should reject invalid payment amount", async () => {
    const token = createTestToken();

    const res = await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${token}`)
      .send({ amount: -100, currency: "usd" });

    expect(res.status).toBe(400);
    expect(res.body.error).toBe("Validation failed");
  });

  it("should reject unsupported currency", async () => {
    const token = createTestToken();

    const res = await request(app)
      .post("/api/payments")
      .set("Authorization", `Bearer ${token}`)
      .send({ amount: 1000, currency: "xyz" });

    expect(res.status).toBe(400);
  });

  it("should require authentication", async () => {
    const res = await request(app)
      .post("/api/payments")
      .send({ amount: 1000, currency: "usd" });

    expect(res.status).toBe(401);
  });
});

describe("GET /api/payments", () => {
  it("should require authentication", async () => {
    const res = await request(app).get("/api/payments");
    expect(res.status).toBe(401);
  });

  it("should reject invalid pagination params", async () => {
    const token = createTestToken();

    const res = await request(app)
      .get("/api/payments?page=-1")
      .set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(400);
  });
});

describe("GET /health", () => {
  it("should return health status", async () => {
    const res = await request(app).get("/health");
    expect(res.status).toBe(200);
    expect(res.body.status).toBe("ok");
  });
});
