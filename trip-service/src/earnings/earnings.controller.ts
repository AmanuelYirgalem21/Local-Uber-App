import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Post, Query , Param} from '@nestjs/common';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { EarningsService } from './earnings.service';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiConsumes, ApiQuery, ApiParam } from '@nestjs/swagger';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { DriverEarningsQueryDto } from './schemas/earning-schema';
import { DriverEarningsResponseDto, AdminDriverEarningsResponseDto } from './responses/earnings-response';
import { driverEarningsQuerySchema, driverIdParamSchema } from './schemas/earning-schema';




@Controller('earnings')
export class EarningsController {
    constructor(private readonly earningsService: EarningsService){}

  // @Get()
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @Status('active')
  // async getEarnings(
  //   @Request() request,
  //   @Query('type') type: 'today' | 'weekly' | 'monthly' | 'annual' | 'custom',
  //   @Query('startDate') startDate?: string,
  //   @Query('endDate') endDate?: string,
  // ) {
  //   return this.earningsService.getEarnings(request.user.id, type, startDate, endDate);
  // }


  @Get()
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'Get driver earnings (Ethiopian Calendar aware)',
  description: 'Returns earnings for today, week, month, year, or custom range using the Ethiopian calendar.',
})
@ApiQuery({
  name: 'type',
  enum: ['today', 'weekly', 'monthly', 'annual', 'custom'],
  default: 'today',
})
@ApiQuery({ name: 'startDate', required: false, type: String, example: '2025-01-01' })
@ApiQuery({ name: 'endDate', required: false, type: String, example: '2025-01-31' })
@ApiSuccessResponse('Driver earnings retrieved successfully', DriverEarningsResponseDto)
@ApiErrorResponse(400, 'startDate and endDate required for custom range')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Account not active')

async getEarnings(
  @Request() req,
  @Query(new ZodValidationPipe(driverEarningsQuerySchema))
  query: DriverEarningsQueryDto,
) {
  return this.earningsService.getEarnings(req.user.id, query.type, query.startDate, query.endDate);
}


//   @Get('driver-earnings/:driverId')
//   async getDriverEarnings(
//   @Param('driverId') driverId: string,
// ) {
//   return this.earningsService.getDriverEarnings(driverId);
// }


@Get('driver-earnings/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Get driver earnings summary (Ethiopian calendar)',
  description: 'Returns weekly, monthly, quarterly, and annual earnings using the Ethiopian calendar.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})

@ApiSuccessResponse('Driver earnings fetched successfully', AdminDriverEarningsResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Driver not found')

async getDriverEarnings(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
) {
  return this.earningsService.getDriverEarnings(params.driverId);
}

}
