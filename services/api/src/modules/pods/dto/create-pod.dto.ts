import { IsString, Length } from 'class-validator';

export class CreatePodDto {
  @IsString()
  @Length(3, 60)
  name!: string;
}
