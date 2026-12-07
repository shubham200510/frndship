import { IsString, Matches } from 'class-validator';

/**
 * Body for POST /auth/otp/request.
 * Phone must be E.164 format, e.g. +919876543210.
 */
export class RequestOtpDto {
  @IsString()
  @Matches(/^\+[1-9]\d{7,14}$/, {
    message: 'phone must be in E.164 format, e.g. +919876543210',
  })
  phone!: string;
}
