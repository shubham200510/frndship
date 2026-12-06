import { Injectable } from "@nestjs/common";
import { loadEnv } from "../../config/env.config";

/** What GET /health returns. No secrets, no internal details. */
export interface HealthStatus {
  status: "ok";
  service: "samevibe-api";
  version: string;
  environment: string;
  uptimeSeconds: number;
  timestamp: string;
}

@Injectable()
export class HealthService {
  private readonly startedAt = Date.now();

  getStatus(): HealthStatus {
    const env = loadEnv();

    return {
      status: "ok",
      service: "samevibe-api",
      version: "0.1.0",
      environment: env.APP_ENV,
      uptimeSeconds: Math.floor((Date.now() - this.startedAt) / 1000),
      timestamp: new Date().toISOString(),
    };
  }
}