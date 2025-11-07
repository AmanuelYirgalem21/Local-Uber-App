import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService  } from '@nestjs/config';
import { ScheduleModule } from '@nestjs/schedule';
import { PassportModule } from '@nestjs/passport';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { CleanupTaskService } from './common/utilities/cleanup-task.service';
import { JwtStrategy } from 'src/common/strategies/jwt.strategy';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { RabbitMQModule } from './common/rabbitmq/rabbitmq.module';
import { AdminPrivilegesModule } from './admin-privileges/admin-privileges.module';
import { PassengersModule } from './passengers/passengers.module';
import { CodesModule } from './codes/codes.module';
import { AdministratorModule } from './administrator/administrator.module';
import { FeedbacksModule } from './feedbacks/feedbacks.module';


@Module({
  imports: [
    PassportModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),
    ScheduleModule.forRoot(),
    PrismaModule,
    UsersModule,
    AuthModule,
    RabbitMQModule,
    AdminPrivilegesModule,
    PassengersModule,
    CodesModule,
    AdministratorModule,
    FeedbacksModule,
  ],
  providers: [CleanupTaskService, JwtStrategy],

})
export class AppModule {}
