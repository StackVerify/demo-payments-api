import { Payment, Refund, PaymentStatus, RefundStatus } from "@prisma/client";

// Re-export Prisma types for convenience
export type { Payment, Refund, PaymentStatus, RefundStatus };

export interface CreatePaymentInput {
  amount: number;
  currency?: string;
  description?: string;
  metadata?: Record<string, unknown>;
}

export interface RefundInput {
  amount?: number;
  reason?: string;
}

export interface PaymentFilters {
  page?: number;
  limit?: number;
  customerId?: string;
  status?: PaymentStatus;
}

export interface PaymentWithRefunds extends Payment {
  refunds: Refund[];
}

export interface PaginatedResponse<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}
