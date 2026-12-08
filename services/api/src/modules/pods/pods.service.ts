import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  PodMemberRole,
  PodMemberStatus,
  PodStatus,
  Prisma,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreatePodDto } from './dto/create-pod.dto';

@Injectable()
export class PodsService {
  constructor(private readonly prisma: PrismaService) {}

  private async serializable<T>(
    work: (tx: Prisma.TransactionClient) => Promise<T>,
  ): Promise<T> {
    for (let attempt = 1; attempt <= 3; attempt += 1) {
      try {
        return await this.prisma.$transaction(work, {
          isolationLevel: Prisma.TransactionIsolationLevel.Serializable,
        });
      } catch (error: unknown) {
        const code =
          typeof error === 'object' && error !== null && 'code' in error
            ? (error as { code?: string }).code
            : undefined;

        if (code === 'P2034' && attempt < 3) {
          continue;
        }
        throw error;
      }
    }

    throw new ConflictException('Please retry');
  }

  async create(userId: string, dto: CreatePodDto) {
    return this.serializable(async (tx) => {
      const profile = await tx.profile.findUnique({
        where: { userId },
        select: { city: true, area: true },
      });

      if (!profile) {
        throw new NotFoundException('Profile not found');
      }

      const pod = await tx.pod.create({
        data: {
          name: dto.name.trim(),
          city: profile.city,
          area: profile.area,
          createdById: userId,
          maxMembers: 6,
        },
        select: {
          id: true,
          name: true,
          city: true,
          area: true,
          status: true,
          maxMembers: true,
          createdAt: true,
        },
      });

      await tx.podMember.create({
        data: {
          podId: pod.id,
          userId,
          role: PodMemberRole.HOST,
          status: PodMemberStatus.ACTIVE,
        },
      });

      return {
        ...pod,
        role: PodMemberRole.HOST,
        memberCount: 1,
      };
    });
  }

  async join(userId: string, podId: string) {
    return this.serializable(async (tx) => {
      const profile = await tx.profile.findUnique({
        where: { userId },
        select: { id: true },
      });

      if (!profile) {
        throw new NotFoundException('Profile not found');
      }

      const pod = await tx.pod.findUnique({
        where: { id: podId },
        select: {
          id: true,
          status: true,
          maxMembers: true,
        },
      });

      if (!pod) {
        throw new NotFoundException('Pod not found');
      }
      if (pod.status === PodStatus.CLOSED) {
        throw new BadRequestException('Pod is closed');
      }

      const existing = await tx.podMember.findUnique({
        where: { podId_userId: { podId, userId } },
        select: { id: true, status: true },
      });

      if (existing?.status === PodMemberStatus.ACTIVE) {
        throw new ConflictException('Already a pod member');
      }
      if (existing?.status === PodMemberStatus.REMOVED) {
        throw new ForbiddenException('You were removed from this pod');
      }

      const activeMembers = await tx.podMember.findMany({
        where: { podId, status: PodMemberStatus.ACTIVE },
        select: { userId: true },
      });

      const memberIds = activeMembers.map((member) => member.userId);
      const block = await tx.block.findFirst({
        where: {
          OR: [
            {
              blockerId: userId,
              blockedUserId: { in: memberIds },
            },
            {
              blockedUserId: userId,
              blockerId: { in: memberIds },
            },
          ],
        },
        select: { id: true },
      });

      if (block) {
        throw new ForbiddenException('Cannot join this pod');
      }

      if (activeMembers.length >= pod.maxMembers) {
        throw new ConflictException('Pod is full');
      }

      if (existing) {
        await tx.podMember.update({
          where: { id: existing.id },
          data: {
            role: PodMemberRole.MEMBER,
            status: PodMemberStatus.ACTIVE,
            joinedAt: new Date(),
            leftAt: null,
          },
        });
      } else {
        await tx.podMember.create({
          data: {
            podId,
            userId,
            role: PodMemberRole.MEMBER,
            status: PodMemberStatus.ACTIVE,
          },
        });
      }

      const memberCount = activeMembers.length + 1;
      const status =
        memberCount >= pod.maxMembers ? PodStatus.FULL : PodStatus.OPEN;

      await tx.pod.update({
        where: { id: podId },
        data: { status },
      });

      return { podId, status: 'JOINED', memberCount };
    });
  }

  async leave(userId: string, podId: string) {
    return this.serializable(async (tx) => {
      const membership = await tx.podMember.findUnique({
        where: { podId_userId: { podId, userId } },
        select: { id: true, role: true, status: true },
      });

      if (!membership || membership.status !== PodMemberStatus.ACTIVE) {
        throw new NotFoundException('Active membership not found');
      }

      if (membership.role === PodMemberRole.HOST) {
        const activeCount = await tx.podMember.count({
          where: { podId, status: PodMemberStatus.ACTIVE },
        });

        if (activeCount > 1) {
          throw new BadRequestException(
            'Host cannot leave while members are active',
          );
        }

        await tx.podMember.update({
          where: { id: membership.id },
          data: {
            status: PodMemberStatus.LEFT,
            leftAt: new Date(),
          },
        });
        await tx.pod.update({
          where: { id: podId },
          data: { status: PodStatus.CLOSED },
        });

        return { podId, status: 'CLOSED' };
      }

      await tx.podMember.update({
        where: { id: membership.id },
        data: {
          status: PodMemberStatus.LEFT,
          leftAt: new Date(),
        },
      });

      await tx.pod.updateMany({
        where: {
          id: podId,
          status: { not: PodStatus.CLOSED },
        },
        data: { status: PodStatus.OPEN },
      });

      return { podId, status: 'LEFT' };
    });
  }

  async removeMember(hostUserId: string, podId: string, memberUserId: string) {
    if (hostUserId === memberUserId) {
      throw new BadRequestException('Host must use leave instead');
    }

    return this.serializable(async (tx) => {
      const host = await tx.podMember.findUnique({
        where: { podId_userId: { podId, userId: hostUserId } },
        select: { role: true, status: true },
      });

      if (
        !host ||
        host.status !== PodMemberStatus.ACTIVE ||
        host.role !== PodMemberRole.HOST
      ) {
        throw new ForbiddenException('Host access required');
      }

      const target = await tx.podMember.findUnique({
        where: { podId_userId: { podId, userId: memberUserId } },
        select: { id: true, role: true, status: true },
      });

      if (!target || target.status !== PodMemberStatus.ACTIVE) {
        throw new NotFoundException('Active member not found');
      }
      if (target.role === PodMemberRole.HOST) {
        throw new BadRequestException('Cannot remove pod host');
      }

      await tx.podMember.update({
        where: { id: target.id },
        data: {
          status: PodMemberStatus.REMOVED,
          leftAt: new Date(),
        },
      });

      await tx.pod.updateMany({
        where: { id: podId, status: { not: PodStatus.CLOSED } },
        data: { status: PodStatus.OPEN },
      });

      return { podId, userId: memberUserId, status: 'REMOVED' };
    });
  }
  async listMine(userId: string) {
    const memberships = await this.prisma.podMember.findMany({
      where: {
        userId,
        status: PodMemberStatus.ACTIVE,
      },
      orderBy: { joinedAt: 'desc' },
      select: {
        role: true,
        joinedAt: true,
        pod: {
          select: {
            id: true,
            name: true,
            city: true,
            area: true,
            status: true,
            maxMembers: true,
            createdAt: true,
            _count: {
              select: {
                members: {
                  where: { status: PodMemberStatus.ACTIVE },
                },
              },
            },
          },
        },
      },
    });

    return memberships.map((membership) => ({
      ...membership.pod,
      role: membership.role,
      joinedAt: membership.joinedAt,
      memberCount: membership.pod._count.members,
      _count: undefined,
    }));
  }

  async getDetail(userId: string, podId: string) {
    const membership = await this.prisma.podMember.findUnique({
      where: { podId_userId: { podId, userId } },
      select: { status: true },
    });

    if (!membership || membership.status !== PodMemberStatus.ACTIVE) {
      throw new ForbiddenException('Pod membership required');
    }

    const pod = await this.prisma.pod.findUnique({
      where: { id: podId },
      select: {
        id: true,
        name: true,
        city: true,
        area: true,
        status: true,
        maxMembers: true,
        createdAt: true,
        members: {
          where: { status: PodMemberStatus.ACTIVE },
          orderBy: { joinedAt: 'asc' },
          select: {
            userId: true,
            role: true,
            joinedAt: true,
            user: {
              select: {
                profile: {
                  select: {
                    displayName: true,
                    ageBand: true,
                    area: true,
                    languages: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!pod) {
      throw new NotFoundException('Pod not found');
    }

    return {
      ...pod,
      members: pod.members.map((member) => ({
        userId: member.userId,
        role: member.role,
        joinedAt: member.joinedAt,
        displayName: member.user.profile?.displayName ?? 'Member',
        ageBand: member.user.profile?.ageBand ?? null,
        area: member.user.profile?.area ?? null,
        languages: member.user.profile?.languages ?? [],
      })),
    };
  }
}
