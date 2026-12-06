import { Type } from 'class-transformer';
import {
  ArrayMaxSize,
  ArrayMinSize,
  IsArray,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
  ValidateNested,
} from 'class-validator';
import { CreateExerciseSetDto } from './create-exercise-set.dto';

export class CreateExerciseDto {
  @IsString()
  @MinLength(2)
  @MaxLength(100)
  nama!: string;

  @IsOptional()
  @IsString()
  @MaxLength(500)
  catatan?: string | null;

  @IsOptional()
  @IsArray()
  @ArrayMinSize(1)
  @ArrayMaxSize(20)
  @ValidateNested({ each: true })
  @Type(() => CreateExerciseSetDto)
  sets?: CreateExerciseSetDto[];
}
