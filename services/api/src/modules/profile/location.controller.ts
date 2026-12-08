import { Body, Controller, Put, Req, UseGuards } from '@nestjs/common';
import { AuthedRequest, JwtGuard } from '../auth/jwt.guard';
import { UpdateLocationDto } from './dto/update-location.dto';
import { ProfileService } from './profile.service';

@Controller('me/location')
@UseGuards(JwtGuard)
export class LocationController {
  constructor(private readonly profiles: ProfileService) {}

  @Put()
  update(@Req() req: AuthedRequest, @Body() body: UpdateLocationDto) {
    return this.profiles.updateLocation(req.userId as string, body);
  }
}
