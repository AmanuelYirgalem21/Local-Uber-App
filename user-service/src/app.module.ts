import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ScheduleModule } from '@nestjs/schedule';
import { CleanupTaskService } from './common/utilities/cleanup-task.service';
import { PassportModule } from '@nestjs/passport';



@Module({
  imports: [
    PassportModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`, 
    }),  
    ScheduleModule.forRoot(), PrismaModule, AuthModule, UsersModule
  ],
  providers: [ CleanupTaskService],

})
export class AppModule {}
