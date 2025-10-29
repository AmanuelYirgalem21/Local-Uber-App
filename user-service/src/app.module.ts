import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CleanupTaskService } from './common/utilities/cleanup-task.service';
import { ClientsModule, Transport } from '@nestjs/microservices';


@Module({
  imports: [
        ClientsModule.register([
      {
        name: 'TRIP_SERVICE',
        transport: Transport.RMQ,
        options: {
          urls: ['amqp://:localhost:5672'],
          queue: 'trip_queue',
          queueOptions: { durable: false },
        },
      },
    ]),
    PassportModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    AuthModule,
    UsersModule,
  ],
  providers: [CleanupTaskService],
})
export class AppModule {}

