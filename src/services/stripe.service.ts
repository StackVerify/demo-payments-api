import Stripe from "stripe";
import { config } from "../config";
import { logger } from "../utils/logger";

const stripe = new Stripe(config.stripe.secretKey, {
  apiVersion: "2023-10-16",
});

interface CreatePaymentIntentParams {
  amount: number;
  currency: string;
  customerId: string;
}

interface CreateRefundParams {
  paymentIntentId: string;
  amount?: number;
}

class StripeService {
  async createPaymentIntent(params: CreatePaymentIntentParams) {
    try {
      const paymentIntent = await stripe.paymentIntents.create({
        amount: params.amount,
        currency: params.currency,
        metadata: { customerId: params.customerId },
        automatic_payment_methods: { enabled: true },
      });

      logger.debug("Stripe PaymentIntent created", { id: paymentIntent.id });
      return paymentIntent;
    } catch (err) {
      logger.error("Stripe createPaymentIntent failed", { error: err });
      throw new StripeServiceError("Failed to create payment intent", err);
    }
  }

  async confirmPaymentIntent(paymentIntentId: string) {
    try {
      return await stripe.paymentIntents.confirm(paymentIntentId);
    } catch (err) {
      logger.error("Stripe confirmPaymentIntent failed", {
        paymentIntentId,
        error: err,
      });
      throw new StripeServiceError("Failed to confirm payment intent", err);
    }
  }

  async createRefund(params: CreateRefundParams) {
    try {
      const refund = await stripe.refunds.create({
        payment_intent: params.paymentIntentId,
        ...(params.amount ? { amount: params.amount } : {}),
      });

      logger.debug("Stripe Refund created", { id: refund.id });
      return refund;
    } catch (err) {
      logger.error("Stripe createRefund failed", { error: err });
      throw new StripeServiceError("Failed to create refund", err);
    }
  }
}

export class StripeServiceError extends Error {
  public readonly cause: unknown;

  constructor(message: string, cause?: unknown) {
    super(message);
    this.name = "StripeServiceError";
    this.cause = cause;
  }
}

export const stripeService = new StripeService();
