import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { PodsController } from './pods.controller';
import { PodsService } from './pods.service';

@Module({
  imports: [AuthModule],
  controllers: [PodsController],
  providers: [PodsService],
})
export class PodsModule {}
