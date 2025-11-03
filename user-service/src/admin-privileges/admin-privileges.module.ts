import { Module } from '@nestjs/common';
import { AdminPrivilegesService } from './admin-privileges.service';
import { AdminPrivilegesController } from './admin-privileges.controller';

@Module({
  providers: [AdminPrivilegesService],
  controllers: [AdminPrivilegesController]
})
export class AdminPrivilegesModule {}
