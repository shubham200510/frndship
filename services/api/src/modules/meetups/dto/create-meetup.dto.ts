import { MeetupActivity } from '@prisma/client';
import { IsEnum, IsInt, IsISO8601, IsOptional, IsString, Length, Max, MaxLength, Min } from 'class-validator';

export class CreateMeetupDto {
  @IsEnum(MeetupActivity)
  activity!: MeetupActivity;

  @IsString()
  @Length(2, 100)
  venueName!: string;

  @IsString()
  @Length(2, 80)
  venueArea!: string;

  @IsISO8601()
  startsAt!: string;

  @IsOptional()
  @IsInt()
  @Min(30)
  @Max(240)
  durationMinutes?: number;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  note?: string;
}
