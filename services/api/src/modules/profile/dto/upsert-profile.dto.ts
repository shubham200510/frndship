import { AgeBand } from '@prisma/client';
import { ArrayMaxSize, ArrayMinSize, IsArray, IsEnum, IsISO8601, IsOptional, IsString, Length, MaxLength } from 'class-validator';

export class UpsertProfileDto {
  @IsString()
  @Length(2, 40)
  displayName!: string;

  @IsEnum(AgeBand)
  ageBand!: AgeBand;

  @IsString()
  @Length(2, 60)
  city!: string;

  @IsString()
  @Length(2, 80)
  area!: string;

  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(5)
  @IsString({ each: true })
  @Length(2, 20, { each: true })
  languages!: string[];

  @IsOptional()
  @IsISO8601()
  relocatedAt?: string;

  @IsOptional()
  @IsString()
  @MaxLength(280)
  bio?: string;
}
