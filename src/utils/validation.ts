import { z } from "zod";

const SUPPORTED_CURRENCIES = ["usd", "eur", "gbp", "cad", "aud"] as const;

export const CreatePaymentSchema = z.object({
  amount: z
    .number()
    .int("Amount must be a whole number (cents)")
    .positive("Amount must be greater than zero")
    .max(99_999_999, "Amount exceeds maximum allowed"),
  currency: z
    .enum(SUPPORTED_CURRENCIES, {
      errorMap: () => ({
        message: `Currency must be one of: ${SUPPORTED_CURRENCIES.join(", ")}`,
      }),
    })
    .optional()
    .default("usd"),
  description: z
    .string()
    .max(500, "Description must be 500 characters or less")
    .optional(),
  metadata: z.record(z.unknown()).optional(),
});

export const RefundSchema = z.object({
  amount: z
    .number()
    .int("Amount must be a whole number (cents)")
    .positive("Refund amount must be greater than zero")
    .optional(),
  reason: z
    .string()
    .max(200, "Reason must be 200 characters or less")
    .optional(),
});

export const PaginationSchema = z.object({
  page: z.coerce
    .number()
    .int()
    .positive()
    .default(1),
  limit: z.coerce
    .number()
    .int()
    .positive()
    .max(100, "Limit cannot exceed 100")
    .default(20),
});

export type CreatePaymentInput = z.infer<typeof CreatePaymentSchema>;
export type RefundInput = z.infer<typeof RefundSchema>;
export type PaginationInput = z.infer<typeof PaginationSchema>;
