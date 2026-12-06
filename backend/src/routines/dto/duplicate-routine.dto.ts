import {
  IsDateString,
  IsOptional,
  IsString,
  MaxLength,
  MinLength,
} from 'class-validator';

export class DuplicateRoutineDto {
  @IsOptional()
  @IsString()
  @MinLength(3)
  @MaxLength(100)
  nama?: string;

  @IsOptional()
  @IsDateString()
  tanggalLatihan?: string | null;
}
