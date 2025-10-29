import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { TripsModule } from './trips/trips.module';
import { ClientsModule, Transport } from '@nestjs/microservices';
import { FaresModule } from './fares/fares.module';
import { PassportModule } from '@nestjs/passport';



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
  ],
  providers: [],
})
export class AppModule {}

