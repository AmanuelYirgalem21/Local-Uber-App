import { Module } from '@nestjs/common';
import { RatesService } from './rates.service';
import { RatesController } from './rates.controller';
import { HolidayService } from './holiday.service';

@Module({
  providers: [RatesService, HolidayService],
  controllers: [RatesController]
})
export class RatesModule {}
