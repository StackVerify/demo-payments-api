import { paymentService } from "../../src/services/payment.service";
import { PrismaClient } from "@prisma/client";

// Access mocked prisma instance
const prisma = new PrismaClient() as jest.Mocked<PrismaClient> & {
  payment: { [K: string]: jest.Mock };
  refund: { [K: string]: jest.Mock };
};

describe("PaymentService", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe("createPayment", () => {
    it("should create a payment with stripe integration", async () => {
      prisma.payment.create.mockResolvedValue({
        id: "pay_1",
        amount: 5000,
        currency: "usd",
        status: "processing",
        stripePaymentIntentId: "pi_test_123",
        customerId: "usr_1",
        description: "Test",
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = await paymentService.createPayment({
        amount: 5000,
        currency: "usd",
        description: "Test",
        customerId: "usr_1",
      });

      expect(result.amount).toBe(5000);
      expect(result.status).toBe("processing");
      expect(prisma.payment.create).toHaveBeenCalledTimes(1);
    });
  });

  describe("getPayment", () => {
    it("should return null for non-existent payment", async () => {
      prisma.payment.findUnique.mockResolvedValue(null);

      const result = await paymentService.getPayment("non_existent");
      expect(result).toBeNull();
    });
  });

  describe("refundPayment", () => {
    it("should throw if payment not found", async () => {
      prisma.payment.findUnique.mockResolvedValue(null);

      await expect(
        paymentService.refundPayment("bad_id", {})
      ).rejects.toThrow("Payment not found");
    });

    it("should throw if payment is not succeeded", async () => {
      prisma.payment.findUnique.mockResolvedValue({
        id: "pay_1",
        amount: 5000,
        currency: "usd",
        status: "pending",
        stripePaymentIntentId: null,
        customerId: "usr_1",
        description: null,
        metadata: null,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      await expect(
        paymentService.refundPayment("pay_1", {})
      ).rejects.toThrow("Payment cannot be refunded");
    });
  });
});
