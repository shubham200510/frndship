import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateReportDto } from './dto/create-report.dto';

@Injectable()
export class SafetyService {
  constructor(private readonly prisma: PrismaService) {}

  async block(blockerId: string, blockedUserId: string) {
    if (blockerId === blockedUserId) {
      throw new BadRequestException('Cannot block yourself');
    }

    const user = await this.prisma.user.findUnique({
      where: { id: blockedUserId },
      select: { id: true },
    });

    if (!user) {
      throw new NotFoundException('User not found');
    }

    const block = await this.prisma.block.upsert({
      where: {
        blockerId_blockedUserId: {
          blockerId,
          blockedUserId,
        },
      },
      update: {},
      create: {
        blockerId,
        blockedUserId,
      },
      select: {
        blockedUserId: true,
        createdAt: true,
      },
    });

    return block;
  }

  async unblock(blockerId: string, blockedUserId: string) {
    await this.prisma.block.deleteMany({
      where: {
        blockerId,
        blockedUserId,
      },
    });

    return { blockedUserId, status: 'UNBLOCKED' };
  }

  async report(reporterId: string, dto: CreateReportDto) {
    if (!dto.reportedUserId && !dto.podId) {
      throw new BadRequestException('Report target required');
    }

    if (dto.reportedUserId && dto.reportedUserId === reporterId) {
      throw new BadRequestException('Cannot report yourself');
    }

    if (dto.reportedUserId) {
      const user = await this.prisma.user.findUnique({
        where: { id: dto.reportedUserId },
        select: { id: true },
      });

      if (!user) {
        throw new NotFoundException('Reported user not found');
      }
    }

    if (dto.podId) {
      const pod = await this.prisma.pod.findUnique({
        where: { id: dto.podId },
        select: { id: true },
      });

      if (!pod) {
        throw new NotFoundException('Pod not found');
      }
    }

    const report = await this.prisma.report.create({
      data: {
        reporterId,
        reportedUserId: dto.reportedUserId ?? null,
        podId: dto.podId ?? null,
        reason: dto.reason,
        details: dto.details?.trim() || null,
      },
      select: {
        id: true,
        reportedUserId: true,
        podId: true,
        reason: true,
        status: true,
        createdAt: true,
      },
    });

    return report;
  }
}
