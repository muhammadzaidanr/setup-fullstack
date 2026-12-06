export type Tingkat = 'pemula' | 'menengah' | 'lanjutan';

export class ExerciseSet {
  id!: string;
  exerciseId!: string;
  nomorSet!: number;
  bebanKg!: number;
  reps!: number;
  selesai!: boolean;
}

export class Exercise {
  id!: string;
  routineId!: string;
  nama!: string;
  catatan!: string | null;
  urutan!: number;
  sets!: ExerciseSet[];
  createdAt!: string;
  updatedAt!: string;
}

export class Routine {
  id!: string;
  nama!: string;
  fokus!: string;
  catatan!: string | null;
  tanggalLatihan!: string | null;
  tingkat!: Tingkat;
  selesai!: boolean;
  exercises!: Exercise[];
  createdAt!: string;
  updatedAt!: string;
}
