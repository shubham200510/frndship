import { z } from "zod";
import {
  activitySchema,
  availabilitySlotSchema,
  batteryModeSchema,
  languageSchema,
  podMemberProfileSchema,
} from "./profile";

export const podStatusSchema = z.enum([
  "forming",
  "confirmed",
  "running",
  "completed",
  "cancelled",
]);

export const meetupSequenceSchema = z.enum(["first", "second", "third"]);

export const meetupStatusSchema = z.enum([
  "scheduled",
  "venue_revealed",
  "in_progress",
  "completed",
  "cancelled",
]);

export const continuationChoiceSchema = z.enum([
  "same_pod",
  "try_another",
  "leave",
]);

/** Venue shown before booking: neighbourhood only. */
export const venuePreviewSchema = z.object({
  zoneLabel: z.string().min(1).max(60),
  city: z.string().min(1).max(60),
  minSpendInr: z.number().int().nonnegative(),
  accessibilityNotes: z.string().max(200).nullable(),
});

/** Venue revealed after booking confirmation. */
export const venueFullSchema = venuePreviewSchema.extend({
  venueId: z.string().uuid(),
  name: z.string().min(1).max(100),
  googleMapsUrl: z.string().url().nullable(),
});

/** One Pod as shown to a member. */
export const podSchema = z.object({
  podId: z.string().uuid(),
  city: z.string().min(1).max(60),
  zoneLabel: z.string().min(1).max(60),
  activity: activitySchema,
  availability: availabilitySlotSchema,
  status: podStatusSchema,
  seatsTotal: z.number().int().min(3).max(6),
  seatsLeft: z.number().int().min(0).max(6),
  priceInr: z.number().int().nonnegative(),
  languages: z.array(languageSchema).min(1),
  members: z.array(podMemberProfileSchema).max(6),
});

/** One upcoming or past meetup session inside a Pod. */
export const meetupSessionSchema = z.object({
  sessionId: z.string().uuid(),
  podId: z.string().uuid(),
  sequence: meetupSequenceSchema,
  status: meetupStatusSchema,
  startAt: z.string().datetime(),
  endAt: z.string().datetime(),
  venue: venuePreviewSchema,
  hostName: z.string().min(1).max(60).nullable(),
});

/** Meetup session with full venue, shown after booking is confirmed. */
export const confirmedMeetupSessionSchema = meetupSessionSchema.extend({
  venue: venueFullSchema,
});

/** POST /pods/:podId/join */
export const joinPodSchema = z.object({
  podId: z.string().uuid(),
  availabilitySlot: availabilitySlotSchema,
  batteryMode: batteryModeSchema,
});

/** POST /pods/sessions/:sessionId/continuation */
export const continuationChoiceInputSchema = z.object({
  choice: continuationChoiceSchema,
});

/** POST /pods/sessions/:sessionId/checkin */
export const hostCheckinSchema = z.object({
  userId: z.string().uuid(),
  sessionId: z.string().uuid(),
});

/** Third meetup confirmation collected from two members separately. */
export const thirdMeetupConfirmationSchema = z.object({
  podId: z.string().uuid(),
  didMeet: z.boolean(),
  memberCount: z.number().int().min(0).max(6).nullable(),
  confirmedAt: z.string().datetime(),
});

export type PodStatus = z.infer<typeof podStatusSchema>;
export type MeetupSequence = z.infer<typeof meetupSequenceSchema>;
export type MeetupStatus = z.infer<typeof meetupStatusSchema>;
export type ContinuationChoice = z.infer<typeof continuationChoiceSchema>;
export type VenuePreview = z.infer<typeof venuePreviewSchema>;
export type VenueFull = z.infer<typeof venueFullSchema>;
export type Pod = z.infer<typeof podSchema>;
export type MeetupSession = z.infer<typeof meetupSessionSchema>;
export type ConfirmedMeetupSession = z.infer<typeof confirmedMeetupSessionSchema>;
export type JoinPod = z.infer<typeof joinPodSchema>;
export type ContinuationChoiceInput = z.infer<typeof continuationChoiceInputSchema>;
export type HostCheckin = z.infer<typeof hostCheckinSchema>;
export type ThirdMeetupConfirmation = z.infer<typeof thirdMeetupConfirmationSchema>;