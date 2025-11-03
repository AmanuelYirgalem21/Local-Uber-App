import { Test, TestingModule } from '@nestjs/testing';
import { AdminPrivilegesController } from './admin-privileges.controller';

describe('AdminPrivilegesController', () => {
  let controller: AdminPrivilegesController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [AdminPrivilegesController],
    }).compile();

    controller = module.get<AdminPrivilegesController>(AdminPrivilegesController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
