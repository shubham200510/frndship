import { Injectable } from '@nestjs/common';
import { createHash, randomInt } from 'node:crypto';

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
    return this.hashCode(phone, code) === storedHash;
  }

  expiresAt(from: Date = new Date()): Date {
    return new Date(from.getTime() + this.ttlMinutes * 60 * 1000);
  }
}
