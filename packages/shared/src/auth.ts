import { z } from "zod";

/**
 * Indian phone number in E.164 format.
 * Example: +919876543210
 */
export const phoneSchema = z
  .string()
  .trim()
  .regex(/^\+91[6-9]\d{9}$/, "Enter a valid Indian mobile number");

/** Six digit numeric OTP. */
export const otpCodeSchema = z
  .string()
  .trim()
  .regex(/^\d{6}$/, "OTP must be 6 digits");

/** Stable identifier generated once per device install. */
export const deviceKeySchema = z
  .string()
  .trim()
  .min(16, "Device key is too short")
  .max(128, "Device key is too long");

export const platformSchema = z.enum(["ios", "android", "web"]);

/** POST /auth/otp/request */
export const otpRequestSchema = z.object({
  phone: phoneSchema,
  deviceKey: deviceKeySchema,
  platform: platformSchema,
});

/** POST /auth/otp/verify */
export const otpVerifySchema = z.object({
  phone: phoneSchema,
  code: otpCodeSchema,
  deviceKey: deviceKeySchema,
});

/** POST /auth/token/refresh */
export const refreshTokenSchema = z.object({
  refreshToken: z.string().min(32, "Invalid refresh token"),
  deviceKey: deviceKeySchema,
});

/** POST /auth/mfa/verify */
export const mfaVerifySchema = z.object({
  code: z.string().trim().regex(/^\d{6}$/, "Authenticator code must be 6 digits"),
  deviceKey: deviceKeySchema,
});

/** Trust levels control which features a user can reach. */
export const trustLevelSchema = z.enum(["L0", "L1", "L2", "L3", "L4"]);

export const accountStatusSchema = z.enum([
  "active",
  "restricted",
  "suspended",
  "pending_deletion",
]);

/** Tokens returned after a successful login. */
export const authTokensSchema = z.object({
  accessToken: z.string().min(1),
  refreshToken: z.string().min(1),
  accessTokenExpiresIn: z.number().int().positive(),
});

/** The signed-in user, safe to send to the client. */
export const authUserSchema = z.object({
  id: z.string().uuid(),
  trustLevel: trustLevelSchema,
  status: accountStatusSchema,
  mfaEnabled: z.boolean(),
  hasProfile: z.boolean(),
});

export const authSessionSchema = z.object({
  user: authUserSchema,
  tokens: authTokensSchema,
});

export type Phone = z.infer<typeof phoneSchema>;
export type Platform = z.infer<typeof platformSchema>;
export type OtpRequest = z.infer<typeof otpRequestSchema>;
export type OtpVerify = z.infer<typeof otpVerifySchema>;
export type RefreshTokenInput = z.infer<typeof refreshTokenSchema>;
export type MfaVerify = z.infer<typeof mfaVerifySchema>;
export type TrustLevel = z.infer<typeof trustLevelSchema>;
export type AccountStatus = z.infer<typeof accountStatusSchema>;
export type AuthTokens = z.infer<typeof authTokensSchema>;
export type AuthUser = z.infer<typeof authUserSchema>;
export type AuthSession = z.infer<typeof authSessionSchema>;