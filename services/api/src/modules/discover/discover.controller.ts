import { Controller, Get, Query, Req, UseGuards } from '@nestjs/common';
import { AuthedRequest, JwtGuard } from '../auth/jwt.guard';
import { DiscoverService } from './discover.service';

@Controller('discover')
@UseGuards(JwtGuard)
export class DiscoverController {
  constructor(private readonly discover: DiscoverService) {}

  @Get('nearby')
  nearby(
    @Req() req: AuthedRequest,
    @Query('radiusKm') radiusKm?: string,
    @Query('limit') limit?: string,
  ) {
    return this.discover.nearby(req.userId as string, radiusKm, limit);
  }
}
