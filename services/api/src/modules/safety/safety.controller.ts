import { Body, Controller, Delete, HttpCode, Param, ParseUUIDPipe, Post, Req, UseGuards } from '@nestjs/common';
import { AuthedRequest, JwtGuard } from '../auth/jwt.guard';
import { CreateReportDto } from './dto/create-report.dto';
import { SafetyService } from './safety.service';

@Controller('safety')
@UseGuards(JwtGuard)
export class SafetyController {
  constructor(private readonly safety: SafetyService) {}

  @Post('blocks/:userId')
  @HttpCode(200)
  block(
    @Req() req: AuthedRequest,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.safety.block(req.userId as string, userId);
  }

  @Delete('blocks/:userId')
  unblock(
    @Req() req: AuthedRequest,
    @Param('userId', ParseUUIDPipe) userId: string,
  ) {
    return this.safety.unblock(req.userId as string, userId);
  }

  @Post('reports')
  report(@Req() req: AuthedRequest, @Body() body: CreateReportDto) {
    return this.safety.report(req.userId as string, body);
  }
}
