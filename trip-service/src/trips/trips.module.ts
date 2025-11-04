import { Module } from '@nestjs/common';
import { TripsService } from './trips.service';
import { TripsController } from './trips.controller';
import { ScheduleModule } from '@nestjs/schedule';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';

@Module({
  
  imports: [ScheduleModule.forRoot()],
  providers: [TripsService, AwsCsvService],
  controllers: [TripsController]
})
export class TripsModule {}
