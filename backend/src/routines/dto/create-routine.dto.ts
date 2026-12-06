import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  IsArray,
  IsDateString,
  IsIn,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';

import type { Tingkat } from '../entities/routine.entity';
import { CreateExerciseDto } from './create-exercise.dto';

export class CreateRoutineDto {
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  nama!: string;

  @IsString()
  @MinLength(3)
  @MaxLength(200)
  fokus!: string;

  @IsOptional()
  @IsString()
  @MaxLength(1000)
  catatan?: string | null;

  @IsOptional()
  @IsDateString()
  tanggalLatihan?: string | null;

  @IsOptional()
  @IsIn(['pemula', 'menengah', 'lanjutan'])
  tingkat?: Tingkat;

  @IsOptional()
  @IsArray()
  @ArrayMaxSize(30)
  @ValidateNested({ each: true })
  @Type(() => CreateExerciseDto)
  exercises?: CreateExerciseDto[];
}
