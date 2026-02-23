// Set test environment before anything else
process.env.NODE_ENV = "test";
process.env.JWT_SECRET = "test-jwt-secret-for-unit-tests";
process.env.STRIPE_SECRET_KEY = "sk_test_fake";
process.env.DATABASE_URL = "postgresql://test:test@localhost:5432/payments_test";

// Mock PrismaClient
jest.mock("@prisma/client", () => {
  const mockPrisma = {
    payment: {
      create: jest.fn(),
      findUnique: jest.fn(),
      findMany: jest.fn(),
      count: jest.fn(),
    },
    refund: {
      create: jest.fn(),
    },
    $connect: jest.fn(),
    $disconnect: jest.fn(),
  };

  return {
    PrismaClient: jest.fn(() => mockPrisma),
    PaymentStatus: {
      pending: "pending",
      processing: "processing",
      succeeded: "succeeded",
      failed: "failed",
      canceled: "canceled",
    },
    RefundStatus: {
      pending: "pending",
      succeeded: "succeeded",
      failed: "failed",
    },
  };
});

// Mock Stripe
jest.mock("stripe", () => {
  return jest.fn().mockImplementation(() => ({
    paymentIntents: {
      create: jest.fn().mockResolvedValue({ id: "pi_test_123" }),
      confirm: jest.fn().mockResolvedValue({ id: "pi_test_123", status: "succeeded" }),
    },
    refunds: {
      create: jest.fn().mockResolvedValue({ id: "re_test_123", status: "succeeded" }),
    },
  }));
});

afterAll(() => {
  jest.restoreAllMocks();
});
