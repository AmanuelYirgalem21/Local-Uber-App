import { Test, TestingModule } from '@nestjs/testing';
import { AdminPrivilegesService } from './admin-privileges.service';

describe('AdminPrivilegesService', () => {
  let service: AdminPrivilegesService;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [AdminPrivilegesService],
    }).compile();

    service = module.get<AdminPrivilegesService>(AdminPrivilegesService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });
});
