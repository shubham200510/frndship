import { z } from "zod";

/** Languages a member is comfortable speaking at a meetup. */
export const languageSchema = z.enum(["hi", "en", "gu", "mr"]);

/** How much social energy the member has for group meetups. */
export const batteryModeSchema = z.enum(["low", "medium", "high"]);

/** Activities the member prefers for a Pod meetup. */
export const activitySchema = z.enum([
  "cafe",
  "walk",
  "board_games",
  "book_club",
  "food_trail",
  "sketching",
]);

/** Comfortable spend per meetup, excluding the platform fee. */
export const spendBandSchema = z.enum(["under_200", "200_400", "400_700"]);

/** Who the member is comfortable meeting in a Pod. */
export const genderComfortSchema = z.enum(["any", "same_gender_only"]);

export const weekdaySchema = z.enum(["sat", "sun"]);

export const timeSlotSchema = z.enum(["morning", "afternoon", "evening"]);

/** One availability window, for example Saturday afternoon. */
export const availabilitySlotSchema = z.object({
  weekday: weekdaySchema,
  slot: timeSlotSchema,
});

/** Display name shown to Pod members. First name or nickname only. */
export const displayNameSchema = z
  .string()
  .trim()
  .min(2, "Name is too short")
  .max(30, "Name is too long")
  .regex(/^[\p{L}\p{M} .'-]+$/u, "Use letters only");

const CURRENT_YEAR = new Date().getFullYear();

/** Birth year. The member must be at least 18 years old. */
export const birthYearSchema = z
  .number()
  .int()
  .min(CURRENT_YEAR - 80, "Enter a valid birth year")
  .max(CURRENT_YEAR - 18, "You must be 18 or older");

/** PUT /profile */
export const upsertProfileSchema = z.object({
  displayName: displayNameSchema,
  birthYear: birthYearSchema,
  city: z.string().trim().min(2).max(60),
  movedInMonthsAgo: z.number().int().min(0).max(120),
  languages: z.array(languageSchema).min(1, "Pick at least one language").max(4),
  batteryMode: batteryModeSchema,
  activityPreferences: z.array(activitySchema).min(1, "Pick at least one activity").max(6),
  spendBand: spendBandSchema,
  travelRadiusKm: z.number().int().min(2).max(15),
  genderComfort: genderComfortSchema,
  alcoholFree: z.boolean(),
  friendshipOnlyConsent: z.literal(true, {
    errorMap: () => ({ message: "Friendship-only consent is required" }),
  }),
  availability: z.array(availabilitySlotSchema).min(1, "Pick at least one slot").max(6),
});

/** Profile as returned to its owner. */
export const profileSchema = upsertProfileSchema.extend({
  id: z.string().uuid(),
  userId: z.string().uuid(),
  zoneLabel: z.string().nullable(),
  vibeSummary: z.string().max(280).nullable(),
  updatedAt: z.string().datetime(),
});

/** Profile as shown to other Pod members. No birth year, no city, no spend band. */
export const podMemberProfileSchema = z.object({
  userId: z.string().uuid(),
  displayName: displayNameSchema,
  languages: z.array(languageSchema),
  activityPreferences: z.array(activitySchema),
  batteryMode: batteryModeSchema,
  isNewcomer: z.boolean(),
});

export type Language = z.infer<typeof languageSchema>;
export type BatteryMode = z.infer<typeof batteryModeSchema>;
export type Activity = z.infer<typeof activitySchema>;
export type SpendBand = z.infer<typeof spendBandSchema>;
export type GenderComfort = z.infer<typeof genderComfortSchema>;
export type Weekday = z.infer<typeof weekdaySchema>;
export type TimeSlot = z.infer<typeof timeSlotSchema>;
export type AvailabilitySlot = z.infer<typeof availabilitySlotSchema>;
export type UpsertProfile = z.infer<typeof upsertProfileSchema>;
export type Profile = z.infer<typeof profileSchema>;
export type PodMemberProfile = z.infer<typeof podMemberProfileSchema>;