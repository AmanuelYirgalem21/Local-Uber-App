import { Module } from '@nestjs/common';
import { AppUpdateService } from './app-update.service';
import { AppUpdateController } from './app-update.controller';

@Module({
  providers: [AppUpdateService],
  controllers: [AppUpdateController]
})
export class AppUpdateModule {}
