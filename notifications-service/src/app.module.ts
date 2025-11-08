import { Module } from '@nestjs/common';
import { NotificationsModule } from './notifications/notifications.module';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { AppUpdateModule } from './app-update/app-update.module';


@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),
    NotificationsModule,
    PrismaModule,
    AppUpdateModule,

  ],
  controllers: [],
  providers: [],
})
export class AppModule {}
