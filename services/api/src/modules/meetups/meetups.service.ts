import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import {
  MeetupStatus,
  PodMemberRole,
  PodMemberStatus,
  PodStatus,
  RsvpStatus,
} from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { CreateMeetupDto } from './dto/create-meetup.dto';
import { RsvpDto } from './dto/rsvp.dto';

@Injectable()
export class MeetupsService {
  constructor(private readonly prisma: PrismaService) {}

  private async requireActiveMember(userId: string, podId: string) {
    const membership = await this.prisma.podMember.findUnique({
      where: { podId_userId: { podId, userId } },
      select: {
        role: true,
        status: true,
        pod: { select: { status: true } },
      },
    });

    if (!membership || membership.status !== PodMemberStatus.ACTIVE) {
      throw new ForbiddenException('Pod membership required');
    }

    return membership;
  }

  private rsvpSummary(rsvps: { status: RsvpStatus }[]) {
    return {
      going: rsvps.filter((rsvp) => rsvp.status === RsvpStatus.GOING).length,
      notGoing: rsvps.filter((rsvp) => rsvp.status === RsvpStatus.NOT_GOING).length,
    };
  }

  async create(userId: string, podId: string, dto: CreateMeetupDto) {
    const membership = await this.requireActiveMember(userId, podId);

    if (membership.pod.status === PodStatus.CLOSED) {
      throw new BadRequestException('Pod is closed');
    }

    const startsAt = new Date(dto.startsAt);
    if (Number.isNaN(startsAt.getTime()) || startsAt <= new Date()) {
      throw new BadRequestException('Meetup must start in the future');
    }

    return this.prisma.$transaction(async (tx) => {
      const meetup = await tx.meetup.create({
        data: {
          podId,
          createdById: userId,
          activity: dto.activity,
          venueName: dto.venueName.trim(),
          venueArea: dto.venueArea.trim(),
          startsAt,
          durationMinutes: dto.durationMinutes ?? 60,
          note: dto.note?.trim() || null,
        },
        select: {
          id: true,
          podId: true,
          createdById: true,
          activity: true,
          venueName: true,
          venueArea: true,
          startsAt: true,
          durationMinutes: true,
          status: true,
          note: true,
          createdAt: true,
        },
      });

      await tx.meetupRsvp.create({
        data: {
          meetupId: meetup.id,
          userId,
          status: RsvpStatus.GOING,
        },
      });

      return {
        ...meetup,
        myRsvp: RsvpStatus.GOING,
        rsvp: { going: 1, notGoing: 0 },
      };
    });
  }

  async listForPod(userId: string, podId: string) {
    await this.requireActiveMember(userId, podId);

    const meetups = await this.prisma.meetup.findMany({
      where: { podId },
      orderBy: { startsAt: 'asc' },
      select: {
        id: true,
        podId: true,
        createdById: true,
        activity: true,
        venueName: true,
        venueArea: true,
        startsAt: true,
        durationMinutes: true,
        status: true,
        note: true,
        createdAt: true,
        createdBy: {
          select: {
            profile: {
              select: { displayName: true },
            },
          },
        },
        rsvps: {
          select: {
            userId: true,
            status: true,
          },
        },
      },
    });

    return meetups.map((meetup) => ({
      id: meetup.id,
      podId: meetup.podId,
      createdById: meetup.createdById,
      createdByName: meetup.createdBy.profile?.displayName ?? 'Member',
      activity: meetup.activity,
      venueName: meetup.venueName,
      venueArea: meetup.venueArea,
      startsAt: meetup.startsAt,
      durationMinutes: meetup.durationMinutes,
      status: meetup.status,
      note: meetup.note,
      createdAt: meetup.createdAt,
      myRsvp: meetup.rsvps.find((rsvp) => rsvp.userId === userId)?.status ?? null,
      rsvp: this.rsvpSummary(meetup.rsvps),
    }));
  }

  async getDetail(userId: string, meetupId: string) {
    const meetup = await this.prisma.meetup.findUnique({
      where: { id: meetupId },
      select: {
        id: true,
        podId: true,
        createdById: true,
        activity: true,
        venueName: true,
        venueArea: true,
        startsAt: true,
        durationMinutes: true,
        status: true,
        note: true,
        createdAt: true,
        pod: {
          select: {
            id: true,
            name: true,
            status: true,
          },
        },
        createdBy: {
          select: {
            profile: {
              select: { displayName: true },
            },
          },
        },
        rsvps: {
          orderBy: { updatedAt: 'asc' },
          select: {
            userId: true,
            status: true,
            updatedAt: true,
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

    if (!meetup) {
      throw new NotFoundException('Meetup not found');
    }

    await this.requireActiveMember(userId, meetup.podId);

    return {
      id: meetup.id,
      pod: meetup.pod,
      createdById: meetup.createdById,
      createdByName: meetup.createdBy.profile?.displayName ?? 'Member',
      activity: meetup.activity,
      venueName: meetup.venueName,
      venueArea: meetup.venueArea,
      startsAt: meetup.startsAt,
      durationMinutes: meetup.durationMinutes,
      status: meetup.status,
      note: meetup.note,
      createdAt: meetup.createdAt,
      myRsvp: meetup.rsvps.find((rsvp) => rsvp.userId === userId)?.status ?? null,
      rsvp: this.rsvpSummary(meetup.rsvps),
      rsvps: meetup.rsvps.map((rsvp) => ({
        userId: rsvp.userId,
        status: rsvp.status,
        updatedAt: rsvp.updatedAt,
        displayName: rsvp.user.profile?.displayName ?? 'Member',
        ageBand: rsvp.user.profile?.ageBand ?? null,
        area: rsvp.user.profile?.area ?? null,
        languages: rsvp.user.profile?.languages ?? [],
      })),
    };
  }

  async rsvp(userId: string, meetupId: string, dto: RsvpDto) {
    const meetup = await this.prisma.meetup.findUnique({
      where: { id: meetupId },
      select: { id: true, podId: true, status: true },
    });

    if (!meetup) {
      throw new NotFoundException('Meetup not found');
    }
    if (meetup.status !== MeetupStatus.SCHEDULED) {
      throw new BadRequestException('Meetup is not open for RSVP');
    }

    await this.requireActiveMember(userId, meetup.podId);

    return this.prisma.meetupRsvp.upsert({
      where: { meetupId_userId: { meetupId, userId } },
      update: { status: dto.status },
      create: {
        meetupId,
        userId,
        status: dto.status,
      },
      select: {
        meetupId: true,
        userId: true,
        status: true,
        updatedAt: true,
      },
    });
  }

  async cancel(userId: string, meetupId: string) {
    const meetup = await this.prisma.meetup.findUnique({
      where: { id: meetupId },
      select: {
        id: true,
        podId: true,
        createdById: true,
        status: true,
      },
    });

    if (!meetup) {
      throw new NotFoundException('Meetup not found');
    }

    const membership = await this.requireActiveMember(userId, meetup.podId);
    const canCancel =
      meetup.createdById === userId || membership.role === PodMemberRole.HOST;

    if (!canCancel) {
      throw new ForbiddenException('Only the creator or pod host can cancel');
    }

    if (meetup.status === MeetupStatus.CANCELLED) {
      return { id: meetup.id, status: MeetupStatus.CANCELLED };
    }

    return this.prisma.meetup.update({
      where: { id: meetupId },
      data: { status: MeetupStatus.CANCELLED },
      select: {
        id: true,
        status: true,
        updatedAt: true,
      },
    });
  }
}
