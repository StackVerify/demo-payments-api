import { Router, Request, Response } from "express";
import { authenticate } from "../middleware/auth";
import { paymentService } from "../services/payment.service";
import {
  CreatePaymentSchema,
  RefundSchema,
  PaginationSchema,
} from "../utils/validation";
import { logger } from "../utils/logger";
import { z } from "zod";

export const paymentsRouter = Router();

paymentsRouter.use(authenticate);

// List payments with pagination
paymentsRouter.get("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const query = PaginationSchema.parse(req.query);
    const result = await paymentService.listPayments({
      page: query.page,
      limit: query.limit,
      customerId: req.user!.userId,
    });
    res.json(result);
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Invalid query parameters", details: err.errors });
      return;
    }
    logger.error("Failed to list payments", { error: err });
    res.status(500).json({ error: "Failed to retrieve payments" });
  }
});

// Get a single payment
paymentsRouter.get(
  "/:id",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const payment = await paymentService.getPayment(req.params.id);

      if (!payment) {
        res.status(404).json({ error: "Payment not found" });
        return;
      }

      res.json(payment);
    } catch (err) {
      logger.error("Failed to get payment", { id: req.params.id, error: err });
      res.status(500).json({ error: "Failed to retrieve payment" });
    }
  }
);

// Create a new payment
paymentsRouter.post("/", async (req: Request, res: Response): Promise<void> => {
  try {
    const input = CreatePaymentSchema.parse(req.body);
    const payment = await paymentService.createPayment({
      ...input,
      customerId: req.user!.userId,
    });
    res.status(201).json(payment);
  } catch (err) {
    if (err instanceof z.ZodError) {
      res.status(400).json({ error: "Validation failed", details: err.errors });
      return;
    }
    logger.error("Failed to create payment", { error: err });
    res.status(500).json({ error: "Failed to create payment" });
  }
});

// Refund a payment
paymentsRouter.post(
  "/:id/refund",
  async (req: Request, res: Response): Promise<void> => {
    try {
      const input = RefundSchema.parse(req.body);
      const refund = await paymentService.refundPayment(req.params.id, input);
      res.status(201).json(refund);
    } catch (err) {
      if (err instanceof z.ZodError) {
        res.status(400).json({ error: "Validation failed", details: err.errors });
        return;
      }

      if (err instanceof Error && err.message === "Payment not found") {
        res.status(404).json({ error: err.message });
        return;
      }

      if (err instanceof Error && err.message === "Payment cannot be refunded") {
        res.status(422).json({ error: err.message });
        return;
      }

      logger.error("Failed to refund payment", {
        paymentId: req.params.id,
        error: err,
      });
      res.status(500).json({ error: "Failed to process refund" });
    }
  }
);
