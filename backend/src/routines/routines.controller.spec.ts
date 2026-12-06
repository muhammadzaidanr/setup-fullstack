import { Test, TestingModule } from '@nestjs/testing';
import { RoutinesController } from './routines.controller';
import { RoutinesService } from './routines.service';

describe('RoutinesController', () => {
  let controller: RoutinesController;

  beforeEach(async () => {
    const mockRoutinesService = {
      findAll: jest.fn(),
      findOne: jest.fn(),
      create: jest.fn(),
      update: jest.fn(),
      remove: jest.fn(),
      getStats: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [RoutinesController],
      providers: [
        { provide: RoutinesService, useValue: mockRoutinesService },
      ],
    }).compile();

    controller = module.get<RoutinesController>(RoutinesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});