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
import { GetRatesResponseDataDto, UpdateRateResponseDataDto , FetchHolidaysResponseDataDto, GetHolidaysResponseDataDto, CreateCustomHolidayResponseDataDto, DeleteHolidayResponseDataDto} from './responses/rates-response';
import { UpdateRateDto, RateIdParamDto, FetchHolidaysQueryDto, CreateCustomHolidayDto, HolidayIdParamDto} from './schemas/rate-schema';
import {updateRateSchema, rateIdParamSchema, fetchHolidaysQuerySchema, createCustomHolidaySchema, holidayIdParamSchema
 } from './schemas/rate-schema';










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







  // @Post('holidays/fetch')
  // async fetchHolidays(@Query('year') year: string) {
  //   const y = parseInt(year, 10);
  //   return this.holidayService.fetchAndStoreEthiopianHolidays(y);
  // }



@Post('holidays/fetch')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Fetch & sync Ethiopian public holidays (Admin only)',
  description:
    'Pulls official Ethiopian holidays from Google Calendar API and stores/updates them in DB.\n' +
    '• Uses `en.et.official#holiday@group.v.calendar.google.com`\n' +
    '• Idempotent — safe to run multiple times\n' +
    '• Perfect for fare surge on holidays (e.g., Timket, Meskel)',
})
@ApiQuery({
  name: 'year',
  type: Number,
  required: true,
  example: 2025,
  description: 'Year in Gregorian calendar (Ethiopian year ≈ Gregorian - 8)',
})
@ApiSuccessResponse('Holidays synced successfully.', FetchHolidaysResponseDataDto)
@ApiErrorResponse(400, 'Year must be a 4-digit number')
@ApiErrorResponse(400, 'Year must be between 2000 and 2100')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(500, 'Failed to fetch holidays from Google Calendar')

async fetchHolidays(
  @Query(new ZodValidationPipe(fetchHolidaysQuerySchema))
  query: FetchHolidaysQueryDto,
) {
  return this.holidayService.fetchAndStoreEthiopianHolidays(query.year);
}






  // @Get('holidays')
  // async getAllHolidays() {
  //   return this.holidayService.getAllHolidays();
  // }



@Get('holidays')
@ApiOperation({
  summary: 'Get all Ethiopian public holidays',
})
@ApiSuccessResponse('Ethiopian holidays retrieved successfully.', GetHolidaysResponseDataDto)

async getAllHolidays() {
  return this.holidayService.getAllHolidays();
}




// @Post('holidays/custom')
// async createCustomHoliday(@Body() body: { date: string; name: string }) {
//   const { date, name } = body;
//   return this.holidayService.addCustomHoliday(date, name);
// }



@Post('holidays/custom')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Create custom holiday (Admin only)',
})
@ApiBody({ type: CreateCustomHolidayDto })
@ApiSuccessResponse('Custom holiday created successfully.', CreateCustomHolidayResponseDataDto)
@ApiErrorResponse(400, 'Date must be in YYYY-MM-DD format')
@ApiErrorResponse(400, 'Invalid or out-of-range date')
@ApiErrorResponse(400, 'Holiday name must be at least 3 characters')
@ApiErrorResponse(409, 'Holiday already exists on this date')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
async createCustomHoliday(
  @Body(new ZodValidationPipe(createCustomHolidaySchema))
  body: CreateCustomHolidayDto,
) {
  return this.holidayService.addCustomHoliday(body.date, body.name);
}






// @Delete('holidays/:id')
// async removeHoliday(@Param('id') id: string) {
//   return this.holidayService.deleteHolidayById(id);
// }




@Delete('holidays/:id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Delete a holiday (Admin only)',
})
@ApiParam({
  name: 'id',
  type: String,
  description: 'UUID of the holiday',
  example: 'holi_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiSuccessResponse('Holiday deleted successfully.', DeleteHolidayResponseDataDto)

@ApiErrorResponse(400, 'Invalid holiday ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Holiday not found')

async removeHoliday(
  @Param(new ZodValidationPipe(holidayIdParamSchema))
  params: HolidayIdParamDto,
) {
  return this.holidayService.deleteHolidayById(params.id);
}
}
