import { z } from "zod";

/**
 * Every environment variable the API needs, checked once at startup.
 * If something is missing or wrong, the server refuses to start
 * instead of failing later in the middle of a user request.
 */
const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  APP_ENV: z.string().min(1).default("local"),
  PORT: z.coerce.number().int().min(1).max(65535).default(4000),
  API_BASE_URL: z.string().url().default("http://localhost:4000/api/v1"),

  /** Comma separated list of allowed browser origins. */
  CORS_ORIGINS: z
    .string()
    .default("http://localhost:8081,http://localhost:19006,http://localhost:3000"),

  LOG_LEVEL: z.enum(["debug", "info", "warn", "error"]).default("debug"),
});

export type AppEnv = z.infer<typeof envSchema> & {
  corsOrigins: string[];
  isProduction: boolean;
};

let cachedEnv: AppEnv | null = null;

/** Reads and validates process.env once, then reuses the result. */
export function loadEnv(): AppEnv {
  if (cachedEnv) {
    return cachedEnv;
  }

  const parsed = envSchema.safeParse(process.env);

  if (!parsed.success) {
    const issues = parsed.error.issues
      .map((issue) => `  - ${issue.path.join(".")}: ${issue.message}`)
      .join("\n");

    throw new Error(`Invalid environment variables:\n${issues}`);
  }

  const data = parsed.data;

  cachedEnv = {
    ...data,
    corsOrigins: data.CORS_ORIGINS.split(",")
      .map((origin) => origin.trim())
      .filter((origin) => origin.length > 0),
    isProduction: data.NODE_ENV === "production",
  };

  return cachedEnv;
}