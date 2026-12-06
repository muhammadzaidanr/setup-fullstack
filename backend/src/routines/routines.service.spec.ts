import { NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { Test, TestingModule } from '@nestjs/testing';
import { PrismaService } from '../prisma/prisma.service';
import { RoutinesService } from './routines.service';

describe('RoutinesService', () => {
  let service: RoutinesService;
  let prisma: {
    routine: {
      findMany: jest.Mock;
      findUnique: jest.Mock;
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    // Arrange (bersama): Prisma palsu, semua method jadi jest.fn()
    prisma = {
      routine: {
        findMany: jest.fn(),
        findUnique: jest.fn(),
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        RoutinesService,
        { provide: PrismaService, useValue: prisma }, // <- override DI
      ],
    }).compile();

    service = module.get<RoutinesService>(RoutinesService);
  });

  describe('findAll', () => {
    it('memakai pagination default & tanpa filter saat "selesai" tidak diberikan', async () => {
      // Arrange
      prisma.routine.findMany.mockResolvedValue([]);

      // Act
      await service.findAll({});

      // Assert
      expect(prisma.routine.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: undefined,
          orderBy: { createdAt: 'desc' },
          skip: 0,
          take: 20,
        }),
      );
    });

    it('memfilter berdasarkan "selesai" & memakai pagination kustom', async () => {
      // Arrange
      prisma.routine.findMany.mockResolvedValue([]);

      // Act
      await service.findAll({ selesai: true, skip: 10, take: 5 });

      // Assert
      expect(prisma.routine.findMany).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { selesai: true },
          orderBy: { createdAt: 'desc' },
          skip: 10,
          take: 5,
        }),
      );
    });
  });

  describe('findOne', () => {
    it('mengembalikan routine saat ditemukan', async () => {
      const routine = { id: '1', nama: 'Push Day', fokus: 'Dada & Trisep' };
      prisma.routine.findUnique.mockResolvedValue(routine);

      await expect(service.findOne('1')).resolves.toEqual(routine);
    });

    it('melempar NotFoundException saat routine tidak ada', async () => {
      prisma.routine.findUnique.mockResolvedValue(null);

      await expect(service.findOne('missing')).rejects.toThrow(
        NotFoundException,
      );
    });
  });

  describe('update', () => {
    it('melempar NotFoundException & tidak memanggil update saat routine tidak ada', async () => {
      prisma.routine.findUnique.mockResolvedValue(null);

      await expect(
        service.update('missing', { selesai: true }),
      ).rejects.toThrow(NotFoundException);
      expect(prisma.routine.update).not.toHaveBeenCalled();
    });

    it('memperbarui routine yang ada', async () => {
      prisma.routine.findUnique.mockResolvedValue({
        id: '1',
        nama: 'Push Day',
        fokus: 'Dada & Trisep',
        selesai: false,
      });
      prisma.routine.findFirst.mockResolvedValue(null); // tidak ada nama duplikat
      prisma.routine.update.mockResolvedValue({
        id: '1',
        nama: 'Push Day',
        fokus: 'Dada & Trisep',
        selesai: true,
      });

      const result = await service.update('1', { selesai: true });

      expect(result.selesai).toBe(true);
      expect(prisma.routine.update).toHaveBeenCalledTimes(1);
    });
  });

  describe('remove', () => {
    it('melempar NotFoundException saat Prisma melempar P2025 (data tidak ada)', async () => {
      const notFoundErr = new Prisma.PrismaClientKnownRequestError(
        'Record not found',
        { code: 'P2025', clientVersion: '6.19.3' },
      );
      prisma.routine.delete.mockRejectedValue(notFoundErr);

      await expect(service.remove('missing')).rejects.toThrow(
        NotFoundException,
      );
    });

    it('menghapus routine yang ada', async () => {
      prisma.routine.delete.mockResolvedValue({ id: '1' });

      await service.remove('1');

      expect(prisma.routine.delete).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });
  });
});