import { IsOptional, IsString, MaxLength, MinLength } from 'class-validator';

export class UpdateExerciseDto {
  @IsOptional()
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nama?: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string | null;
}
