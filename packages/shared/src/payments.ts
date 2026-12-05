import { z } from "zod";

export const paymentStatusSchema = z.enum([
  "pending",
  "authorised",
  "captured",
  "failed",
  "refunded",
  "partially_refunded",
]);

export const bookingStatusSchema = z.enum([
  "initiated",
  "payment_pending",
  "confirmed",
  "checked_in",
  "no_show",
  "cancelled",
  "refunded",
]);

export const refundReasonSchema = z.enum([
  "pod_cancelled",
  "insufficient_members",
  "user_cancelled_before_cutoff",
  "safety_incident",
  "bond_release",
  "admin_override",
]);

/** POST /bookings: start a booking for one meetup session. */
export const createBookingSchema = z.object({
  meetupSessionId: z.string().uuid(),
  idempotencyKey: z.string().uuid("idempotencyKey must be a UUID"),
});

/** Server response after creating a Razorpay order. */
export const razorpayOrderSchema = z.object({
  bookingId: z.string().uuid(),
  razorpayOrderId: z.string().min(1),
  amountInr: z.number().int().positive(),
  bondInr: z.number().int().nonnegative(),
  currency: z.literal("INR"),
  keyId: z.string().min(1),
});

/** POST /bookings/:bookingId/verify: sent by app after Razorpay payment. */
export const verifyPaymentSchema = z.object({
  bookingId: z.string().uuid(),
  razorpayOrderId: z.string().min(1),
  razorpayPaymentId: z.string().min(1),
  razorpaySignature: z.string().min(1),
});

/** Booking as returned to the user. */
export const bookingSchema = z.object({
  bookingId: z.string().uuid(),
  meetupSessionId: z.string().uuid(),
  amountInr: z.number().int().nonnegative(),
  bondInr: z.number().int().nonnegative(),
  status: bookingStatusSchema,
  checkedInAt: z.string().datetime().nullable(),
  createdAt: z.string().datetime(),
});

/** POST /bookings/:bookingId/cancel */
export const cancelBookingSchema = z.object({
  bookingId: z.string().uuid(),
  idempotencyKey: z.string().uuid("idempotencyKey must be a UUID"),
});

/** Admin: POST /admin/refunds */
export const issueRefundSchema = z.object({
  bookingId: z.string().uuid(),
  amountInr: z.number().int().positive(),
  reason: refundReasonSchema,
  idempotencyKey: z.string().uuid("idempotencyKey must be a UUID"),
  adminNote: z.string().max(500).optional(),
});

/** Refund record returned to admin. */
export const refundSchema = z.object({
  refundId: z.string().uuid(),
  bookingId: z.string().uuid(),
  amountInr: z.number().int().positive(),
  reason: refundReasonSchema,
  status: z.enum(["pending", "processed", "failed"]),
  providerRef: z.string().nullable(),
  createdAt: z.string().datetime(),
});

export type PaymentStatus = z.infer<typeof paymentStatusSchema>;
export type BookingStatus = z.infer<typeof bookingStatusSchema>;
export type RefundReason = z.infer<typeof refundReasonSchema>;
export type CreateBooking = z.infer<typeof createBookingSchema>;
export type RazorpayOrder = z.infer<typeof razorpayOrderSchema>;
export type VerifyPayment = z.infer<typeof verifyPaymentSchema>;
export type Booking = z.infer<typeof bookingSchema>;
export type CancelBooking = z.infer<typeof cancelBookingSchema>;
export type IssueRefund = z.infer<typeof issueRefundSchema>;
export type Refund = z.infer<typeof refundSchema>;