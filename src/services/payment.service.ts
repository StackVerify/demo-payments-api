import { PrismaClient, PaymentStatus, Prisma } from "@prisma/client";
import { stripeService } from "./stripe.service";
import { CreatePaymentInput, RefundInput, PaymentFilters } from "../models/payment";
import { logger } from "../utils/logger";

const prisma = new PrismaClient();

class PaymentService {
  async createPayment(input: CreatePaymentInput & { customerId: string }) {
    const paymentIntent = await stripeService.createPaymentIntent({
      amount: input.amount,
      currency: input.currency ?? "usd",
      customerId: input.customerId,
    });

    const payment = await prisma.payment.create({
      data: {
        amount: input.amount,
        currency: input.currency ?? "usd",
        status: PaymentStatus.processing,
        stripePaymentIntentId: paymentIntent.id,
        customerId: input.customerId,
        description: input.description,
        metadata: input.metadata as Prisma.InputJsonValue,
      },
    });

    logger.info("Payment created", { paymentId: payment.id, amount: input.amount });
    return payment;
  }

  async getPayment(id: string) {
    return prisma.payment.findUnique({
      where: { id },
      include: { refunds: true },
    });
  }

  async listPayments(filters: PaymentFilters) {
    const { page = 1, limit = 20, customerId } = filters;
    const skip = (page - 1) * limit;

    const where: Prisma.PaymentWhereInput = {};
    if (customerId) where.customerId = customerId;

    const [payments, total] = await Promise.all([
      prisma.payment.findMany({
        where,
        orderBy: { createdAt: "desc" },
        skip,
        take: limit,
        include: { refunds: true },
      }),
      prisma.payment.count({ where }),
    ]);

    return {
      data: payments,
      pagination: {
        page,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }

  async refundPayment(paymentId: string, input: RefundInput) {
    const payment = await prisma.payment.findUnique({ where: { id: paymentId } });

    if (!payment) {
      throw new Error("Payment not found");
    }

    if (payment.status !== PaymentStatus.succeeded) {
      throw new Error("Payment cannot be refunded");
    }

    const stripeRefund = await stripeService.createRefund({
      paymentIntentId: payment.stripePaymentIntentId!,
      amount: input.amount,
    });

    const refund = await prisma.refund.create({
      data: {
        paymentId: payment.id,
        amount: input.amount ?? payment.amount,
        reason: input.reason,
        status: stripeRefund.status === "succeeded" ? "succeeded" : "pending",
      },
    });

    logger.info("Refund processed", {
      refundId: refund.id,
      paymentId,
      amount: refund.amount,
    });

    return refund;
  }
}

export const paymentService = new PaymentService();
