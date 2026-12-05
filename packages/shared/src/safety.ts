import { z } from "zod";

export const reportReasonSchema = z.enum([
  "harassment",
  "romantic_or_sexual_advances",
  "threat_or_violence",
  "hate_speech",
  "fake_profile",
  "underage",
  "spam_or_selling",
  "no_show_pattern",
  "other",
]);

export const reportSeveritySchema = z.enum(["low", "medium", "high", "critical"]);

export const reportStatusSchema = z.enum([
  "submitted",
  "under_review",
  "action_taken",
  "no_action",
  "closed",
]);

export const moderationDecisionSchema = z.enum([
  "no_action",
  "warning",
  "temporary_restriction",
  "permanent_ban",
]);

/** POST /safety/reports: the reporter is taken from the session, never from the body. */
export const createReportSchema = z.object({
  targetUserId: z.string().uuid(),
  podId: z.string().uuid().optional(),
  reason: reportReasonSchema,
  details: z.string().trim().max(1000, "Keep details under 1000 characters").optional(),
});

/** Report as shown back to the person who filed it. The target never sees this. */
export const myReportSchema = z.object({
  reportId: z.string().uuid(),
  reason: reportReasonSchema,
  status: reportStatusSchema,
  createdAt: z.string().datetime(),
});

/** POST /safety/blocks */
export const createBlockSchema = z.object({
  blockedUserId: z.string().uuid(),
  reason: z.string().trim().max(200).optional(),
});

/** DELETE /safety/blocks/:blockedUserId */
export const removeBlockSchema = z.object({
  blockedUserId: z.string().uuid(),
});

/**
 * Admin: POST /admin/moderation/:caseId/decision
 * Only a human reviewer can submit this. AI summaries are stored separately.
 */
export const moderationDecisionInputSchema = z.object({
  caseId: z.string().uuid(),
  decision: moderationDecisionSchema,
  severity: reportSeveritySchema,
  reasonNote: z.string().trim().min(10, "Explain the decision").max(1000),
  restrictionDays: z.number().int().min(1).max(365).optional(),
});

export type ReportReason = z.infer<typeof reportReasonSchema>;
export type ReportSeverity = z.infer<typeof reportSeveritySchema>;
export type ReportStatus = z.infer<typeof reportStatusSchema>;
export type ModerationDecision = z.infer<typeof moderationDecisionSchema>;
export type CreateReport = z.infer<typeof createReportSchema>;
export type MyReport = z.infer<typeof myReportSchema>;
export type CreateBlock = z.infer<typeof createBlockSchema>;
export type RemoveBlock = z.infer<typeof removeBlockSchema>;
export type ModerationDecisionInput = z.infer<typeof moderationDecisionInputSchema>;