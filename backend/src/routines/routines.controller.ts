import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  Patch,
  Post,
  Query,
  UseGuards,
} from '@nestjs/common';

import {
  CurrentUser,
  type AuthenticatedUser,
} from '../auth/decorators/current-user.decorator';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { CreateExerciseSetDto } from './dto/create-exercise-set.dto';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { CreateRoutineDto } from './dto/create-routine.dto';
import { DuplicateRoutineDto } from './dto/duplicate-routine.dto';
import { UpdateExerciseSetDto } from './dto/update-exercise-set.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { UpdateRoutineDto } from './dto/update-routine.dto';
import { RoutinesService } from './routines.service';
import { QueryRoutinesDto } from './dto/query-routines.dto';

@UseGuards(JwtAuthGuard)
@Controller('routines')
export class RoutinesController {
  constructor(private readonly routinesService: RoutinesService) {}

  @Get()
  findAll(
    @CurrentUser() user: AuthenticatedUser,
    @Query() query: QueryRoutinesDto,
  ) {
    console.log('Diminta oleh:', user.email);
    return this.routinesService.findAll(query);
  }

  @Get('stats')
  getStats() {
    return this.routinesService.getStats();
  }

  @Get(':id')
  findOne(@Param('id') id: string) {
    return this.routinesService.findOne(id);
  }

  @Post()
  create(@Body() dto: CreateRoutineDto) {
    return this.routinesService.create(dto);
  }

  @Post(':id/duplicate')
  duplicate(@Param('id') id: string, @Body() dto: DuplicateRoutineDto) {
    return this.routinesService.duplicate(id, dto);
  }

  @Patch(':id')
  update(@Param('id') id: string, @Body() dto: UpdateRoutineDto) {
    return this.routinesService.update(id, dto);
  }

  @Delete(':id')
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(@Param('id') id: string) {
    return this.routinesService.remove(id);
  }

  @Post(':id/exercises')
  addExercise(@Param('id') id: string, @Body() dto: CreateExerciseDto) {
    return this.routinesService.addExercise(id, dto);
  }

  @Patch(':routineId/exercises/:exerciseId')
  updateExercise(
    @Param('routineId') routineId: string,
    @Param('exerciseId') exerciseId: string,
    @Body() dto: UpdateExerciseDto,
  ) {
    return this.routinesService.updateExercise(routineId, exerciseId, dto);
  }

  @Delete(':routineId/exercises/:exerciseId')
  removeExercise(
    @Param('routineId') routineId: string,
    @Param('exerciseId') exerciseId: string,
  ) {
    return this.routinesService.removeExercise(routineId, exerciseId);
  }

  @Post(':routineId/exercises/:exerciseId/sets')
  addSet(
    @Param('routineId') routineId: string,
    @Param('exerciseId') exerciseId: string,
    @Body() dto: CreateExerciseSetDto,
  ) {
    return this.routinesService.addSet(routineId, exerciseId, dto);
  }

  @Patch(':routineId/sets/:setId')
  updateSet(
    @Param('routineId') routineId: string,
    @Param('setId') setId: string,
    @Body() dto: UpdateExerciseSetDto,
  ) {
    return this.routinesService.updateSet(routineId, setId, dto);
  }

  @Delete(':routineId/sets/:setId')
  removeSet(
    @Param('routineId') routineId: string,
    @Param('setId') setId: string,
  ) {
    return this.routinesService.removeSet(routineId, setId);
  }
}
