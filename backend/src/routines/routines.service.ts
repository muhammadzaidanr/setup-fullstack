import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { CreateExerciseSetDto } from './dto/create-exercise-set.dto';
import { CreateExerciseDto } from './dto/create-exercise.dto';
import { CreateRoutineDto } from './dto/create-routine.dto';
import { DuplicateRoutineDto } from './dto/duplicate-routine.dto';
import { UpdateExerciseSetDto } from './dto/update-exercise-set.dto';
import { UpdateExerciseDto } from './dto/update-exercise.dto';
import { UpdateRoutineDto } from './dto/update-routine.dto';
import { QueryRoutinesDto } from './dto/query-routines.dto';

const ROUTINE_INCLUDE = {
  exercises: {
    orderBy: { urutan: 'asc' as const },
    include: {
      sets: {
        orderBy: { nomorSet: 'asc' as const },
      },
    },
  },
};

const DEFAULT_TAKE = 20;

function normalisasiCatatan(nilai?: string | null): string | null | undefined {
  if (nilai === undefined) return undefined;
  if (nilai === null) return null;
  const trimmed = nilai.trim();
  return trimmed.length > 0 ? trimmed : null;
}

@Injectable()
export class RoutinesService {
  constructor(private readonly prisma: PrismaService) {}

    findAll(query: QueryRoutinesDto = {}) {
    return this.prisma.routine.findMany({
      where:
        query.selesai === undefined ? undefined : { selesai: query.selesai },
      orderBy: { createdAt: 'desc' },
      skip: query.skip ?? 0,
      take: query.take ?? DEFAULT_TAKE, // default 20, tak pernah > 100
      include: ROUTINE_INCLUDE,
    });
  }

  async findOne(id: string) {
    const routine = await this.prisma.routine.findUnique({
      where: { id },
      include: ROUTINE_INCLUDE,
    });

    if (!routine) {
      throw new NotFoundException(`Routine dengan id ${id} tidak ditemukan`);
    }

    return routine;
  }

  async create(dto: CreateRoutineDto) {
    const nama = dto.nama.trim();
    const fokus = dto.fokus.trim();
    const catatan = normalisasiCatatan(dto.catatan) ?? null;

    await this.validasiRoutine(nama, fokus);

    const exercisesData = (dto.exercises ?? []).map((exercise, index) => {
      const namaGerakan = exercise.nama.trim();
      if (namaGerakan.length < 2) {
        throw new BadRequestException(
          'Nama gerakan minimal 2 karakter setelah spasi tepi dihapus',
        );
      }

      const setsInput =
        exercise.sets && exercise.sets.length > 0
          ? exercise.sets
          : [{ bebanKg: 0, reps: 10, selesai: false }];

      return {
        nama: namaGerakan,
        catatan: normalisasiCatatan(exercise.catatan) ?? null,
        urutan: index + 1,
        sets: {
          create: setsInput.map((setItem, setIndex) => ({
            nomorSet: setIndex + 1,
            bebanKg: setItem.bebanKg ?? 0,
            reps: setItem.reps ?? 10,
            selesai: setItem.selesai ?? false,
          })),
        },
      };
    });

    return this.prisma.routine.create({
      data: {
        nama,
        fokus,
        catatan,
        tanggalLatihan: dto.tanggalLatihan
          ? new Date(dto.tanggalLatihan)
          : null,
        tingkat: dto.tingkat ?? 'pemula',
        ...(exercisesData.length > 0
          ? { exercises: { create: exercisesData } }
          : {}),
      },
      include: ROUTINE_INCLUDE,
    });
  }

  async update(id: string, dto: UpdateRoutineDto) {
    const existing = await this.findOne(id);

    const nama = dto.nama?.trim() ?? existing.nama;
    const fokus = dto.fokus?.trim() ?? existing.fokus;

    await this.validasiRoutine(nama, fokus, id);

    try {
      return await this.prisma.routine.update({
        where: { id },
        data: {
          nama,
          fokus,
          catatan: normalisasiCatatan(dto.catatan),
          tanggalLatihan:
            dto.tanggalLatihan === undefined
              ? undefined
              : dto.tanggalLatihan
                ? new Date(dto.tanggalLatihan)
                : null,
          tingkat: dto.tingkat,
          selesai: dto.selesai,
        },
        include: ROUTINE_INCLUDE,
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Routine dengan id ${id} tidak ditemukan`);
      }
      throw error;
    }
  }

  async duplicate(id: string, dto?: DuplicateRoutineDto) {
    const sumber = await this.findOne(id);

    const namaBaru = dto?.nama
      ? dto.nama.trim()
      : await this.buatNamaDuplikat(sumber.nama);

    await this.validasiRoutine(namaBaru, sumber.fokus);

    const tanggalLatihan =
      dto?.tanggalLatihan === undefined
        ? new Date()
        : dto.tanggalLatihan
          ? new Date(dto.tanggalLatihan)
          : null;

    return this.prisma.routine.create({
      data: {
        nama: namaBaru,
        fokus: sumber.fokus,
        catatan: sumber.catatan,
        tanggalLatihan,
        tingkat: sumber.tingkat,
        selesai: false,
        exercises: {
          create: sumber.exercises.map((exercise, index) => ({
            nama: exercise.nama,
            catatan: exercise.catatan,
            urutan: index + 1,
            sets: {
              create: exercise.sets.map((setItem, setIndex) => ({
                nomorSet: setIndex + 1,
                bebanKg: setItem.bebanKg,
                reps: setItem.reps,
                selesai: false,
              })),
            },
          })),
        },
      },
      include: ROUTINE_INCLUDE,
    });
  }

  async remove(id: string) {
    try {
      await this.prisma.routine.delete({
        where: { id },
      });
    } catch (error) {
      if (
        error instanceof Prisma.PrismaClientKnownRequestError &&
        error.code === 'P2025'
      ) {
        throw new NotFoundException(`Routine dengan id ${id} tidak ditemukan`);
      }
      throw error;
    }
  }

  async addExercise(routineId: string, dto: CreateExerciseDto) {
    const routine = await this.findOne(routineId);
    const nama = dto.nama.trim();

    if (nama.length < 2) {
      throw new BadRequestException(
        'Nama gerakan minimal 2 karakter setelah spasi tepi dihapus',
      );
    }

    const urutanBerikutnya =
      routine.exercises.reduce((max, item) => Math.max(max, item.urutan), 0) +
      1;

    const setsInput =
      dto.sets && dto.sets.length > 0
        ? dto.sets
        : [
            { bebanKg: 0, reps: 10, selesai: false },
            { bebanKg: 0, reps: 10, selesai: false },
            { bebanKg: 0, reps: 10, selesai: false },
          ];

    await this.prisma.exercise.create({
      data: {
        routineId,
        nama,
        catatan: normalisasiCatatan(dto.catatan) ?? null,
        urutan: urutanBerikutnya,
        sets: {
          create: setsInput.map((setItem, idx) => ({
            nomorSet: idx + 1,
            bebanKg: setItem.bebanKg ?? 0,
            reps: setItem.reps ?? 10,
            selesai: setItem.selesai ?? false,
          })),
        },
      },
    });

    return this.findOne(routineId);
  }

  async updateExercise(
    routineId: string,
    exerciseId: string,
    dto: UpdateExerciseDto,
  ) {
    const exercise = await this.prisma.exercise.findFirst({
      where: { id: exerciseId, routineId },
    });

    if (!exercise) {
      throw new NotFoundException(
        `Gerakan dengan id ${exerciseId} tidak ditemukan pada routine ini`,
      );
    }

    const nama = dto.nama !== undefined ? dto.nama.trim() : undefined;
    if (nama !== undefined && nama.length < 2) {
      throw new BadRequestException(
        'Nama gerakan minimal 2 karakter setelah spasi tepi dihapus',
      );
    }

    await this.prisma.exercise.update({
      where: { id: exerciseId },
      data: {
        nama,
        catatan: normalisasiCatatan(dto.catatan),
      },
    });

    return this.findOne(routineId);
  }

  async removeExercise(routineId: string, exerciseId: string) {
    const exercise = await this.prisma.exercise.findFirst({
      where: { id: exerciseId, routineId },
    });

    if (!exercise) {
      throw new NotFoundException(
        `Gerakan dengan id ${exerciseId} tidak ditemukan pada routine ini`,
      );
    }

    await this.prisma.exercise.delete({
      where: { id: exerciseId },
    });

    return this.findOne(routineId);
  }

  async addSet(
    routineId: string,
    exerciseId: string,
    dto?: CreateExerciseSetDto,
  ) {
    const exercise = await this.prisma.exercise.findFirst({
      where: { id: exerciseId, routineId },
      include: {
        sets: { orderBy: { nomorSet: 'asc' } },
      },
    });

    if (!exercise) {
      throw new NotFoundException(
        `Gerakan dengan id ${exerciseId} tidak ditemukan pada routine ini`,
      );
    }

    const setTerakhir = exercise.sets[exercise.sets.length - 1];
    const nomorSet = (setTerakhir?.nomorSet ?? 0) + 1;

    await this.prisma.exerciseSet.create({
      data: {
        exerciseId,
        nomorSet,
        bebanKg: dto?.bebanKg ?? setTerakhir?.bebanKg ?? 0,
        reps: dto?.reps ?? setTerakhir?.reps ?? 10,
        selesai: dto?.selesai ?? false,
      },
    });

    return this.findOne(routineId);
  }

  async updateSet(
    routineId: string,
    setId: string,
    dto: UpdateExerciseSetDto,
  ) {
    const setItem = await this.prisma.exerciseSet.findUnique({
      where: { id: setId },
      include: { exercise: { select: { routineId: true } } },
    });

    if (!setItem || setItem.exercise.routineId !== routineId) {
      throw new NotFoundException(
        `Set dengan id ${setId} tidak ditemukan pada routine ini`,
      );
    }

    await this.prisma.exerciseSet.update({
      where: { id: setId },
      data: {
        bebanKg: dto.bebanKg,
        reps: dto.reps,
        selesai: dto.selesai,
      },
    });

    return this.findOne(routineId);
  }

  async removeSet(routineId: string, setId: string) {
    const setItem = await this.prisma.exerciseSet.findUnique({
      where: { id: setId },
      include: { exercise: { select: { id: true, routineId: true } } },
    });

    if (!setItem || setItem.exercise.routineId !== routineId) {
      throw new NotFoundException(
        `Set dengan id ${setId} tidak ditemukan pada routine ini`,
      );
    }

    await this.prisma.$transaction(async (tx) => {
      await tx.exerciseSet.delete({ where: { id: setId } });

      const sisaSet = await tx.exerciseSet.findMany({
        where: { exerciseId: setItem.exercise.id },
        orderBy: { nomorSet: 'asc' },
      });

      await Promise.all(
        sisaSet.map((item, idx) =>
          tx.exerciseSet.update({
            where: { id: item.id },
            data: { nomorSet: idx + 1 },
          }),
        ),
      );
    });

    return this.findOne(routineId);
  }

  async getStats() {
    const [total, selesai, belumSelesai, pemula, menengah, lanjutan] =
      await Promise.all([
        this.prisma.routine.count(),
        this.prisma.routine.count({ where: { selesai: true } }),
        this.prisma.routine.count({ where: { selesai: false } }),
        this.prisma.routine.count({ where: { tingkat: 'pemula' } }),
        this.prisma.routine.count({ where: { tingkat: 'menengah' } }),
        this.prisma.routine.count({ where: { tingkat: 'lanjutan' } }),
      ]);

    return {
      total,
      selesai,
      belumSelesai,
      berdasarkanTingkat: {
        pemula,
        menengah,
        lanjutan,
      },
    };
  }

  private async buatNamaDuplikat(namaSumber: string): Promise<string> {
    const namaDasar = namaSumber.replace(/\s*\(Sesi\s+\d+\)$/i, '').trim();
    const batasDasar = namaDasar.slice(0, 86).trim();

    let nomor = 2;
    while (nomor <= 500) {
      const kandidat = `${batasDasar} (Sesi ${nomor})`;
      const sudahAda = await this.prisma.routine.findFirst({
        where: { nama: { equals: kandidat, mode: 'insensitive' } },
      });

      if (!sudahAda) {
        return kandidat;
      }
      nomor += 1;
    }

    return `${batasDasar.slice(0, 75)} (${Date.now()})`;
  }

  private async validasiRoutine(
    nama: string,
    fokus: string,
    abaikanId?: string,
  ): Promise<void> {
    if (nama.length < 3 || fokus.length < 3) {
      throw new BadRequestException(
        'Nama dan fokus minimal 3 karakter setelah spasi tepi dihapus',
      );
    }

    const duplikat = await this.prisma.routine.findFirst({
      where: {
        nama: {
          equals: nama,
          mode: 'insensitive',
        },
        ...(abaikanId ? { NOT: { id: abaikanId } } : {}),
      },
    });

    if (duplikat) {
      throw new ConflictException(
        `Routine dengan nama "${nama}" sudah tersedia`,
      );
    }
  }
}
