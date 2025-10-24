// src/cleanup/cleanup-task.service.ts
import { Injectable } from '@nestjs/common';
import { Cron, CronExpression } from '@nestjs/schedule';
import { PrismaService } from './prisma/prisma.service';


@Injectable()
export class CleanupTaskService {
  constructor(private readonly prisma: PrismaService) {}

  @Cron('*/1 * * * *')
  async handleCron() {
    await this.prisma.verificationCodes.deleteMany({
      where: { expiresAt: { lt: new Date() } },
    });
  }
}
