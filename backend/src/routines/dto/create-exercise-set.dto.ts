import {
  IsBoolean,
  IsInt,
  IsNumber,
  IsOptional,
  Max,
  Min,
} from 'class-validator';

export class CreateExerciseSetDto {
  @IsOptional()
  @IsNumber()
  @Min(0)
  @Max(1000)
  bebanKg?: number;

  @IsOptional()
  @IsInt()
  @Min(1)
  @Max(500)
  reps?: number;

  @IsOptional()
  @IsBoolean()
  selesai?: boolean;
}
