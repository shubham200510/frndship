import { Module } from '@nestjs/common';
import { AuthModule } from '../auth/auth.module';
import { MeetupsController } from './meetups.controller';
import { MeetupsService } from './meetups.service';

@Module({
  imports: [AuthModule],
  controllers: [MeetupsController],
  providers: [MeetupsService],
})
export class MeetupsModule {}
