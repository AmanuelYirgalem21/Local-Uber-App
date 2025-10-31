// import { Injectable } from '@nestjs/common';
// import { Cron } from '@nestjs/schedule';
// import { PrismaService } from '../../../../user-service/src/prisma/prisma.service';

// @Injectable()
// export class CleanupTaskService {
//   constructor(private readonly prisma: PrismaService) {}

//   @Cron('*/1 * * * *')
//   async deleteExpiredVerificationCodes() {
//     console.log('hi');
//     const now = new Date(); 
//     await this.prisma.verificationCodes.deleteMany({
//       where: { expiresAt: { lt: now } },
//     });
//   }

// }
