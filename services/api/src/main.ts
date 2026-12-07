import "reflect-metadata";
import { Logger, ValidationPipe } from "@nestjs/common";
import { NestFactory } from "@nestjs/core";
import { NestExpressApplication } from "@nestjs/platform-express";
import { AppModule } from "./app.module";
import { loadEnv } from "./config/env.config";

async function bootstrap(): Promise<void> {
  const env = loadEnv();

  const app = await NestFactory.create<NestExpressApplication>(AppModule);

  // Hide the "X-Powered-By: Express" header so attackers learn less about the server.
  app.disable("x-powered-by");

  app.useGlobalPipes(new ValidationPipe({ whitelist: true, forbidNonWhitelisted: true, transform: true }));

  // Every route lives under /api/v1, for example /api/v1/health.
  app.setGlobalPrefix("api/v1");

  // Only the listed app and admin origins can call the API from a browser.
  app.enableCors({
    origin: env.corsOrigins,
    credentials: true,
  });

  // Close connections cleanly when the server is stopped.
  app.enableShutdownHooks();

  await app.listen(env.PORT);

  Logger.log(
    `SameVibe API running at http://localhost:${env.PORT}/api/v1/health`,
    "Bootstrap",
  );
}

bootstrap().catch((error: unknown) => {
  console.error("API failed to start:", error);
  process.exit(1);
});