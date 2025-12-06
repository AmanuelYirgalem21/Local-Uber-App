import { Module } from '@nestjs/common';
import { RatesService } from './rates.service';
import { RatesController } from './rates.controller';
import { HolidayService } from './holiday.service';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';

@Module({
  providers: [RatesService, HolidayService, AwsCsvService],
  controllers: [RatesController]
})
export class RatesModule {}
