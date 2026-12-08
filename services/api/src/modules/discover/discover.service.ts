import { BadRequestException, Injectable, NotFoundException } from '@nestjs/common';
import { AgeBand, UserStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';

const EARTH_RADIUS_KM = 6371;
const DEFAULT_RADIUS_KM = 5;
const MAX_RADIUS_KM = 25;
const DEFAULT_LIMIT = 20;
const MAX_LIMIT = 50;
const SCAN_LIMIT = 200;

export interface NearbyResult {
  userId: string;
  displayName: string;
  ageBand: AgeBand;
  area: string;
  languages: string[];
  distanceKm: number;
}

function toRad(deg: number): number {
  return (deg * Math.PI) / 180;
}

function haversineKm(lat1: number, lon1: number, lat2: number, lon2: number): number {
  const dLat = toRad(lat2 - lat1);
  const dLon = toRad(lon2 - lon1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLon / 2) * Math.sin(dLon / 2);
  return 2 * EARTH_RADIUS_KM * Math.asin(Math.min(1, Math.sqrt(a)));
}

@Injectable()
export class DiscoverService {
  constructor(private readonly prisma: PrismaService) {}

  private parseNumber(raw: string | undefined, fallback: number, min: number, max: number, name: string): number {
    if (raw === undefined || raw === '') {
      return fallback;
    }
    const value = Number(raw);
    if (!Number.isFinite(value) || value < min || value > max) {
      throw new BadRequestException(name + ' must be a number between ' + min + ' and ' + max);
    }
    return value;
  }

  async nearby(userId: string, radiusRaw?: string, limitRaw?: string) {
    const radiusKm = this.parseNumber(radiusRaw, DEFAULT_RADIUS_KM, 1, MAX_RADIUS_KM, 'radiusKm');
    const limit = Math.floor(this.parseNumber(limitRaw, DEFAULT_LIMIT, 1, MAX_LIMIT, 'limit'));

    const me = await this.prisma.profile.findUnique({
      where: { userId },
      select: { latitude: true, longitude: true },
    });
    if (!me) {
      throw new NotFoundException('Profile not found');
    }
    if (me.latitude === null || me.longitude === null) {
      throw new BadRequestException('Set your location first');
    }
    const myLat = me.latitude;
    const myLng = me.longitude;

    const latDelta = radiusKm / 111;
    const lngDelta = radiusKm / (111 * Math.max(Math.cos(toRad(myLat)), 0.01));

    const blocks = await this.prisma.block.findMany({
      where: {
        OR: [{ blockerId: userId }, { blockedUserId: userId }],
      },
      select: { blockerId: true, blockedUserId: true },
    });
    const excludedUserIds = [
      userId,
      ...blocks.map((block) =>
        block.blockerId === userId ? block.blockedUserId : block.blockerId,
      ),
    ];
    const rows = await this.prisma.profile.findMany({
      where: {
        userId: { notIn: excludedUserIds },
        latitude: { gte: myLat - latDelta, lte: myLat + latDelta },
        longitude: { gte: myLng - lngDelta, lte: myLng + lngDelta },
        user: { status: UserStatus.ACTIVE },
      },
      select: {
        userId: true,
        displayName: true,
        ageBand: true,
        area: true,
        languages: true,
        latitude: true,
        longitude: true,
      },
      take: SCAN_LIMIT,
    });

    const results: NearbyResult[] = [];
    for (const row of rows) {
      if (row.latitude === null || row.longitude === null) {
        continue;
      }
      const distanceKm = Math.round(haversineKm(myLat, myLng, row.latitude, row.longitude) * 10) / 10;
      if (distanceKm > radiusKm) {
        continue;
      }
      results.push({
        userId: row.userId,
        displayName: row.displayName,
        ageBand: row.ageBand,
        area: row.area,
        languages: row.languages,
        distanceKm,
      });
    }
    results.sort((a, b) => a.distanceKm - b.distanceKm);

    return { radiusKm, count: Math.min(results.length, limit), results: results.slice(0, limit) };
  }
}
