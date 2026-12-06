import { OmitType, PartialType } from '@nestjs/mapped-types';
import { IsBoolean, IsOptional } from 'class-validator';
import { CreateRoutineDto } from './create-routine.dto';

export class UpdateRoutineDto extends PartialType(
  OmitType(CreateRoutineDto, ['exercises'] as const),
) {
  @IsOptional()
  @IsBoolean()
  selesai?: boolean;
}
