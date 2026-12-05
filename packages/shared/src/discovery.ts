import { z } from "zod";
import { activitySchema, timeSlotSchema, weekdaySchema } from "./profile";

/**
 * One foreground GPS fix sent by the app after the user taps "Find nearby".
 * The server rounds it to an approximate cell immediately and never stores it.
 * Bounds limit the pilot to India.
 */
export const locationFixSchema = z.object({
  latitude: z.number().min(6).max(37.5),
  longitude: z.number().min(68).max(97.5),
  accuracyMeters: z.number().nonnegative().max(5000),
});

/** Distance is always shown as a band, never as an exact number. */
export const distanceBandSchema = z.enum(["under_2km", "2_4km", "4_8km", "8_15km"]);

/**
 * Nearby newcomer counts are bucketed so a small number
 * cannot be used to identify a single person.
 */
export const countBucketSchema = z.enum(["none", "1_to_4", "5_to_9", "10_plus"]);

/** GET /discovery/nearby query. Query strings arrive as text, so numbers are coerced. */
export const discoveryQuerySchema = z.object({
  radiusKm: z.coerce.number().int().min(2).max(15).default(8),
  activity: activitySchema.optional(),
});

/** Approximate area saved after a location fix. No coordinates. */
export const approximateAreaSchema = z.object({
  zoneLabel: z.string().min(1).max(60),
  updatedAt: z.string().datetime(),
});

/** One open Pod the user could join, as seen in discovery. */
export const openPodCardSchema = z.object({
  podId: z.string().uuid(),
  zoneLabel: z.string().min(1).max(60),
  distanceBand: distanceBandSchema,
  weekday: weekdaySchema,
  slot: timeSlotSchema,
  activity: activitySchema,
  seatsTotal: z.number().int().min(3).max(6),
  seatsLeft: z.number().int().min(0).max(6),
  priceInr: z.number().int().nonnegative(),
  firstMeetupDate: z.string().date(),
});

/** GET /discovery/nearby response. */
export const nearbySummarySchema = z.object({
  area: approximateAreaSchema,
  newcomersNearby: countBucketSchema,
  openPods: z.array(openPodCardSchema).max(20),
});

export type LocationFix = z.infer<typeof locationFixSchema>;
export type DistanceBand = z.infer<typeof distanceBandSchema>;
export type CountBucket = z.infer<typeof countBucketSchema>;
export type DiscoveryQuery = z.infer<typeof discoveryQuerySchema>;
export type ApproximateArea = z.infer<typeof approximateAreaSchema>;
export type OpenPodCard = z.infer<typeof openPodCardSchema>;
export type NearbySummary = z.infer<typeof nearbySummarySchema>;