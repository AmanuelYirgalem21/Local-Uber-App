import { RatesService } from './rates.service';
import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Post, Query, Param} from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { EventPattern, Payload } from '@nestjs/microservices';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { HolidayService } from './holiday.service';


@Controller('rates')
export class RatesController {
    constructor (private readonly ratesService: RatesService,
      private readonly holidayService: HolidayService,
    ){}

 @Get()
  async getRates() {
    return this.ratesService.getRates();
  }


  @Patch(':id')
  async updateRate(@Param('id') id: string, @Body() body: any) {
    return this.ratesService.updateRate(id, body);
  }

  @Post('holidays/fetch')
  async fetchHolidays(@Query('year') year: string) {
    const y = parseInt(year, 10);
    return this.holidayService.fetchAndStoreEthiopianHolidays(y);
  }






  @Get('holidays')
  async getAllHolidays() {
    return this.holidayService.getAllHolidays();
  }




@Post('holidays/custom')
async createCustomHoliday(@Body() body: { date: string; name: string }) {
  const { date, name } = body;
  return this.holidayService.addCustomHoliday(date, name);
}



@Delete('holidays/:id')
async removeHoliday(@Param('id') id: string) {
  return this.holidayService.deleteHolidayById(id);
}
}
