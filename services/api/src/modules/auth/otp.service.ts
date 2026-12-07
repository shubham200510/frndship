import { Injectable } from '@nestjs/common';
import { createHash, randomInt, timingSafeEqual } from 'node:crypto';

/**
 * Generates and hashes one-time passcodes.
 * Codes are never stored or logged in plain text.
 */
@Injectable()
export class OtpService {
  readonly codeLength = 6;
  readonly ttlMinutes = 5;
  readonly maxAttempts = 5;

  generateCode(): string {
    return randomInt(0, 1_000_000).toString().padStart(this.codeLength, '0');
  }

  hashCode(phone: string, code: string): string {
    const pepper = process.env.OTP_PEPPER ?? 'dev-only-pepper';
    return createHash('sha256').update(`${phone}:${code}:${pepper}`).digest('hex');
  }

  isMatch(phone: string, code: string, storedHash: string): boolean {
    const actual = Buffer.from(this.hashCode(phone, code), 'hex');
    const expected = Buffer.from(storedHash, 'hex');
    return actual.length === expected.length && timingSafeEqual(actual, expected);
  }

  expiresAt(from: Date = new Date()): Date {
    return new Date(from.getTime() + this.ttlMinutes * 60 * 1000);
  }
}
