import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { UpsertProfileDto } from './dto/upsert-profile.dto';

const PROFILE_SELECT = {
  displayName: true,
  ageBand: true,
  city: true,
  area: true,
  languages: true,
  relocatedAt: true,
  bio: true,
  updatedAt: true,
} as const;

@Injectable()
export class ProfileService {
  constructor(private readonly prisma: PrismaService) {}

  async get(userId: string) {
    const profile = await this.prisma.profile.findUnique({
      where: { userId },
      select: PROFILE_SELECT,
    });
    if (!profile) {
      throw new NotFoundException('Profile not found');
    }
    return profile;
  }

  async upsert(userId: string, dto: UpsertProfileDto) {
    const data = {
      displayName: dto.displayName.trim(),
      ageBand: dto.ageBand,
      city: dto.city.trim(),
      area: dto.area.trim(),
      languages: dto.languages.map((lang) => lang.trim().toLowerCase()),
      relocatedAt: dto.relocatedAt ? new Date(dto.relocatedAt) : null,
      bio: dto.bio?.trim() || null,
      ageConfirmedAt: new Date(),
    };
    return this.prisma.profile.upsert({
      where: { userId },
      create: { userId, ...data },
      update: data,
      select: PROFILE_SELECT,
    });
  }
}
