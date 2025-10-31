import { Module } from '@nestjs/common';
import { TripsService } from './trips.service';
import { TripsController } from './trips.controller';
import { ScheduleModule } from '@nestjs/schedule';

@Module({
  
  imports: [ScheduleModule.forRoot()],
  providers: [TripsService],
  controllers: [TripsController]
})
export class TripsModule {}
