import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './modules/auth/auth.module';
import { ProfileModule } from './modules/profile/profile.module';
import { DiscoverModule } from './modules/discover/discover.module';
import { PodsModule } from './modules/pods/pods.module';
import { SafetyModule } from './modules/safety/safety.module';
import { MeetupsModule } from './modules/meetups/meetups.module';
import { HealthModule } from './modules/health/health.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [ConfigModule.forRoot({ isGlobal: true }), PrismaModule, HealthModule, AuthModule, ProfileModule, DiscoverModule, PodsModule, SafetyModule, MeetupsModule],
})
export class AppModule {}
