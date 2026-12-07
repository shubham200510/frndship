import { Injectable } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { createHash, randomBytes } from 'node:crypto';

/**
 * Issues short-lived access tokens (JWT) and long-lived refresh tokens.
 * Refresh tokens are random strings; only their SHA-256 hash is stored.
 */
export interface AccessTokenPayload {
  sub: string;
}

@Injectable()
export class TokenService {
  readonly accessTtl = '15m';
  readonly refreshTtlDays = 30;

  constructor(private readonly jwt: JwtService) {}

  async signAccessToken(userId: string): Promise<string> {
    return this.jwt.signAsync({ sub: userId }, { expiresIn: this.accessTtl });
  }

  async verifyAccessToken(token: string): Promise<AccessTokenPayload> {
    return this.jwt.verifyAsync<AccessTokenPayload>(token);
  }

  generateRefreshToken(): string {
    return randomBytes(32).toString('hex');
  }

  hashRefreshToken(token: string): string {
    return createHash('sha256').update(token).digest('hex');
  }

  refreshExpiresAt(from: Date = new Date()): Date {
    return new Date(from.getTime() + this.refreshTtlDays * 24 * 60 * 60 * 1000);
  }
}
