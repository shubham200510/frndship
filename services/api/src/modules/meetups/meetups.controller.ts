import { Body, Controller, Get, HttpCode, Param, ParseUUIDPipe, Post, Put, Req, UseGuards } from '@nestjs/common';
import { AuthedRequest, JwtGuard } from '../auth/jwt.guard';
import { CreateMeetupDto } from './dto/create-meetup.dto';
import { RsvpDto } from './dto/rsvp.dto';
import { MeetupsService } from './meetups.service';

@Controller()
@UseGuards(JwtGuard)
export class MeetupsController {
  constructor(private readonly meetups: MeetupsService) {}

  @Post('pods/:podId/meetups')
  create(
    @Req() req: AuthedRequest,
    @Param('podId', ParseUUIDPipe) podId: string,
    @Body() body: CreateMeetupDto,
  ) {
    return this.meetups.create(req.userId as string, podId, body);
  }

  @Get('pods/:podId/meetups')
  listForPod(
    @Req() req: AuthedRequest,
    @Param('podId', ParseUUIDPipe) podId: string,
  ) {
    return this.meetups.listForPod(req.userId as string, podId);
  }

  @Get('meetups/:id')
  detail(@Req() req: AuthedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.meetups.getDetail(req.userId as string, id);
  }

  @Put('meetups/:id/rsvp')
  rsvp(
    @Req() req: AuthedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Body() body: RsvpDto,
  ) {
    return this.meetups.rsvp(req.userId as string, id, body);
  }

  @Post('meetups/:id/cancel')
  @HttpCode(200)
  cancel(@Req() req: AuthedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.meetups.cancel(req.userId as string, id);
  }
}
