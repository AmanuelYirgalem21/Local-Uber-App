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
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiConsumes, ApiQuery, ApiParam } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';
import { GetRatesResponseDataDto } from './responses/trips-response';


@Controller('rates')
export class RatesController {
    constructor (private readonly ratesService: RatesService,
      private readonly holidayService: HolidayService,
    ){}


    /////////////----------


//  @Get()
//   async getRates() {
//     return this.ratesService.getRates();
//   }



@Get()
@ApiOperation({
  summary: 'Get all fare rates',

})
@ApiSuccessResponse('Fare rates retrieved successfully.', GetRatesResponseDataDto)

@ApiErrorResponse(500, 'Failed to fetch rates')
async getRates() {
  return this.ratesService.getRates();
}





  // @Patch(':id')
  // async updateRate(@Param('id') id: string, @Body() body: any) {
  //   return this.ratesService.updateRate(id, body);
  // }



  @Patch(':id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Update a fare rate (Admin only)',

})
@ApiParam({
  name: 'id',
  type: String,
  description: 'UUID of the rate',
  example: 'rate_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiBody({ type: UpdateRateDto })
@ApiSuccessResponse('Rate updated successfully.', UpdateRateResponseDataDto)
@ApiErrorResponse(400, 'Invalid rate ID format')
@ApiErrorResponse(400, 'startTime and endTime are required for regular and night rates')
@ApiErrorResponse(400, 'maximumFare must be >= minimumFare')
@ApiErrorResponse(400, 'Invalid time format. Use HH:mm:ss')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Rate not found')

async updateRate(
  @Param(new ZodValidationPipe(rateIdParamSchema))
  params: RateIdParamDto,

  @Body(new ZodValidationPipe(updateRateSchema))
  body: UpdateRateDto,
) {
  return this.ratesService.updateRate(params.id, body);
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
