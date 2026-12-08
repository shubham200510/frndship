import { Body, Controller, Delete, Get, HttpCode, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { AuthedRequest, JwtGuard } from '../auth/jwt.guard';
import { CreatePodDto } from './dto/create-pod.dto';
import { PodsService } from './pods.service';

@Controller('pods')
@UseGuards(JwtGuard)
export class PodsController {
  constructor(private readonly pods: PodsService) {}

  @Post()
  create(@Req() req: AuthedRequest, @Body() body: CreatePodDto) {
    return this.pods.create(req.userId as string, body);
  }

  @Get('my')
  listMine(@Req() req: AuthedRequest) {
    return this.pods.listMine(req.userId as string);
  }

  @Get(':id')
  detail(@Req() req: AuthedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.pods.getDetail(req.userId as string, id);
  }

  @Post(':id/join')
  @HttpCode(200)
  join(@Req() req: AuthedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.pods.join(req.userId as string, id);
  }

  @Delete(':id/members/:userId')
  removeMember(
    @Req() req: AuthedRequest,
    @Param('id', ParseUUIDPipe) id: string,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.pods.removeMember(req.userId as string, id, userId);
  }
  @Post(':id/leave')
  @HttpCode(200)
  leave(@Req() req: AuthedRequest, @Param('id', ParseUUIDPipe) id: string) {
    return this.pods.leave(req.userId as string, id);
  }
}
