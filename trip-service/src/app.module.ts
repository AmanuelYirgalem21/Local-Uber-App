import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { TripsModule } from './trips/trips.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { FaresModule } from './fares/fares.module';
import { PassportModule } from '@nestjs/passport';
import { JwtStrategy } from 'src/common/strategies/jwt.strategy';
import { RabbitMQModule } from './common/rabbitmq/rabbitmq.module';
import { ScheduleModule } from '@nestjs/schedule';
import { EarningsModule } from './earnings/earnings.module';
import { AdminPrivilegesModule } from './admin-privileges/admin-privileges.module';
import { RatesModule } from './rates/rates.module';





@Module({
  imports: [
    PassportModule,
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: `.env.${process.env.NODE_ENV || 'development'}`,
    }),
    PrismaModule,
    TripsModule,
    FaresModule,
    RabbitMQModule,
    EarningsModule,
    AdminPrivilegesModule,
    RatesModule,
  ],
  providers: [JwtStrategy],
})
export class AppModule {}

