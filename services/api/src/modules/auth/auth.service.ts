import { HttpException, HttpStatus, Injectable, UnauthorizedException } from '@nestjs/common';
import { OtpPurpose, UserStatus } from '@prisma/client';
import { PrismaService } from '../../prisma/prisma.service';
import { OtpService } from './otp.service';
import { TokenService } from './token.service';

@Injectable()
export class AuthService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly otp: OtpService,
    private readonly tokens: TokenService,
  ) {}

  async requestOtp(phone: string) {
    const user = await this.prisma.user.findUnique({
      where: { phoneE164: phone },
      select: { id: true },
    });

    const recent = await this.prisma.otpChallenge.findFirst({
      where: { phoneE164: phone, consumedAt: null, createdAt: { gt: new Date(Date.now() - 60000) } },
      select: { id: true },
    });
    if (recent) {
      throw new HttpException('Please wait before requesting another code', HttpStatus.TOO_MANY_REQUESTS);
    }

    const code = this.otp.generateCode();
    const challenge = await this.prisma.otpChallenge.create({
      data: {
        userId: user?.id ?? null,
        phoneE164: phone,
        purpose: user ? OtpPurpose.LOGIN : OtpPurpose.SIGNUP,
        codeHash: this.otp.hashCode(phone, code),
        expiresAt: this.otp.expiresAt(),
      },
      select: { id: true, expiresAt: true },
    });

    return {
      challengeId: challenge.id,
      expiresAt: challenge.expiresAt,
      devCode: process.env.NODE_ENV === 'production' ? undefined : code,
    };
  }

  async verifyOtp(phone: string, code: string) {
    const challenge = await this.prisma.otpChallenge.findFirst({
      where: { phoneE164: phone, consumedAt: null, expiresAt: { gt: new Date() } },
      orderBy: { createdAt: 'desc' },
    });

    if (!challenge || challenge.attempts >= challenge.maxAttempts) {
      throw new UnauthorizedException('Invalid or expired code');
    }

    if (!this.otp.isMatch(phone, code, challenge.codeHash)) {
      await this.prisma.otpChallenge.update({
        where: { id: challenge.id },
        data: { attempts: { increment: 1 } },
      });
      throw new UnauthorizedException('Invalid or expired code');
    }

    const now = new Date();
    await this.prisma.otpChallenge.update({
      where: { id: challenge.id },
      data: { consumedAt: now },
    });

    const user = await this.prisma.user.upsert({
      where: { phoneE164: phone },
      create: { phoneE164: phone, phoneVerifiedAt: now, status: UserStatus.ACTIVE },
      update: { phoneVerifiedAt: now, status: UserStatus.ACTIVE },
      select: { id: true, phoneE164: true, status: true, role: true },
    });

    return {
      accessToken: await this.tokens.signAccessToken(user.id),
      refreshToken: await this.issueRefreshToken(user.id),
      user,
    };
  }

  async me(userId: string) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
      select: { id: true, phoneE164: true, status: true, role: true },
    });
    if (!user) {
      throw new UnauthorizedException('User not found');
    }
    return user;
  }

  private async issueRefreshToken(userId: string): Promise<string> {
    const token = this.tokens.generateRefreshToken();
    await this.prisma.refreshToken.create({
      data: {
        userId,
        tokenHash: this.tokens.hashRefreshToken(token),
        expiresAt: this.tokens.refreshExpiresAt(),
      },
    });
    return token;
  }

  async refresh(refreshToken: string) {
    const tokenHash = this.tokens.hashRefreshToken(refreshToken);
    const stored = await this.prisma.refreshToken.findUnique({ where: { tokenHash } });
    if (!stored || stored.revokedAt || stored.expiresAt < new Date()) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    const user = await this.prisma.user.findUnique({
      where: { id: stored.userId },
      select: { id: true, status: true },
    });
    if (!user || user.status !== UserStatus.ACTIVE) {
      throw new UnauthorizedException('User not active');
    }
    const claimed = await this.prisma.refreshToken.updateMany({
      where: { id: stored.id, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    if (claimed.count !== 1) {
      throw new UnauthorizedException('Invalid refresh token');
    }
    return {
      accessToken: await this.tokens.signAccessToken(user.id),
      refreshToken: await this.issueRefreshToken(user.id),
    };
  }

  async logout(refreshToken: string) {
    const tokenHash = this.tokens.hashRefreshToken(refreshToken);
    await this.prisma.refreshToken.updateMany({
      where: { tokenHash, revokedAt: null },
      data: { revokedAt: new Date() },
    });
    return { ok: true };
  }
}
