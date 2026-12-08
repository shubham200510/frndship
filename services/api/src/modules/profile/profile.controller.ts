import { Body, Controller, Get, Put, Req, UseGuards } from '@nestjs/common';
import { AuthedRequest, JwtGuard } from '../auth/jwt.guard';
import { UpsertProfileDto } from './dto/upsert-profile.dto';
import { ProfileService } from './profile.service';

@Controller('me/profile')
@UseGuards(JwtGuard)
export class ProfileController {
  constructor(private readonly profiles: ProfileService) {}

  @Get()
  get(@Req() req: AuthedRequest) {
    return this.profiles.get(req.userId as string);
  }

  @Put()
  upsert(@Req() req: AuthedRequest, @Body() body: UpsertProfileDto) {
    return this.profiles.upsert(req.userId as string, body);
  }
}
