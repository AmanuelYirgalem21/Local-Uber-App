import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Post, Query, Param} from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { TripsService } from './trips.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { EventPattern, Payload } from '@nestjs/microservices';
import { driverActivatedSchema, driverStateChangeSchema, checkDriverTripSchema } from './schemas/trip-schema';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiConsumes, ApiQuery, ApiParam } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';
import { StartTripDto , UpdateTripDto, EndTripDto, PageAndLimitDto, AdminActiveTripsQueryDto, AdminTripHistoryQueryDto, TripIdParamDto, 
  ExportTripHistoryQueryDto, DriverTripsQueryDto, DriverTripsParamDto, PassengerTripsQueryDto, PassengerPhoneParamDto} from './schemas/trip-schema';
import { startTripSchema, updateTripSchema, endTripSchema, pageAndLimitSchema, adminActiveTripsQuerySchema, adminTripHistoryQuerySchema, 
  tripIdParamSchema , exportTripHistoryQuerySchema, driverTripsParamSchema, driverTripsQuerySchema, passengerPhoneParamSchema, passengerTripsQuerySchema} from './schemas/trip-schema';
import { StartTripResponseDataDto, UpdateTripResponseDataDto, EndTripResponseDataDto, TripHistoryResponseDataDto, ActiveTripsAdminResponseDataDto, 
  TripHistoryAdminResponseDataDto, TripDetailAdminResponseDataDto, ExportTripHistoryResponseDataDto, DriverTripsResponseDataDto, PassengerTripsResponseDataDto } from './responses/trips-response';











@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}




  @EventPattern('driver.activated')
  async handleDriverActivated(
    @Payload(new ZodValidationPipe(driverActivatedSchema)) payload: z.infer<typeof driverActivatedSchema>
  ) {
    return this.tripsService.copyDriver(payload);
  }





  @MessagePattern('driver.state.change')
  async handleDriverStateChange(
    @Payload(new ZodValidationPipe(driverStateChangeSchema)) payload: z.infer<typeof driverStateChangeSchema>,
  ) {
    return this.tripsService.handleDriverStateChange(payload);
  }




  @MessagePattern('driver.trip.check')
  async handleCheckDriverTrip(
    @Payload(new ZodValidationPipe(checkDriverTripSchema)) payload: z.infer<typeof checkDriverTripSchema>,
  ) {
    return this.tripsService.checkDriverActiveTrip(payload);
  }











  @Get('summary')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async getTripSummary(@Request() request) {
    const { id: driverId, deviceId } = request.user;
    return this.tripsService.getTripSummary(request.user);

  }





  // @EventPattern('passenger.created')
  // async handleNewPassengerEvent(@Payload() payload: { id: string; phoneNumber: string; photo?: string }) {
  //   await this.tripsService.createPassengerCopy(payload);
  // }




///////////---------start-------------//////////


  // @Post('start')
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @Status('active')
  // async startTrip(@Request() request, @Body() body: any) {
  //   const { phoneNumber, pickupLocation, dropoffLocation } = body;
  //   return this.tripsService.startTrip(
  //     request.user,
  //     phoneNumber,
  //     pickupLocation,
  //     dropoffLocation,
  //   );
  // }






@Post('start')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'Start a new trip',
  description:
    'Creates a new trip in "inRoute" status. Passenger is auto-created via event if not exists.',
})
@ApiBody({
  type: StartTripDto,
  description: 'Phone number must be Ethiopian format (+2519XXXXXXXX)'})
@ApiSuccessResponse('Trip started successfully.', StartTripResponseDataDto)
@ApiErrorResponse(400, 'Invalid phone number format. Use +2519XXXXXXXX')
@ApiErrorResponse(400, 'Pickup location is required')
@ApiErrorResponse(400, 'Pickup location must be 255 characters or less')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Only active drivers can start trips')
@ApiErrorResponse(409, 'Driver already has an active trip') // optional if you add this check later

async startTrip(
  @Request() request,
  @Body(new ZodValidationPipe(startTripSchema))
  body: z.infer<typeof startTripSchema>,
) {
  const { phoneNumber, pickupLocation, dropoffLocation } = body;
  return this.tripsService.startTrip(
    request.user,
    phoneNumber,
    pickupLocation,
    dropoffLocation ?? undefined,
  );
}








  // @Patch('update')
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @Status('active')
  // async updateTrip(
  //   @Request() request,
  //   @Body(new ZodValidationPipe(updateTripSchema))
  //   body: z.infer<typeof updateTripSchema>,
  // ) {
  //   const { tripId, fare, distance, currentLocation } = body;

  //   return this.tripsService.updateTrip(
  //     request.user,
  //     tripId,
  //     fare,
  //     distance,
  //     currentLocation,
  //   );
  // }


@Patch('update')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'Update ongoing trip (meter update)',
})
@ApiBody({
  type: UpdateTripDto,
})
@ApiSuccessResponse('Trip updated successfully.', UpdateTripResponseDataDto)
@ApiErrorResponse(400, 'Invalid trip ID format')
@ApiErrorResponse(400, 'Fare must be positive')
@ApiErrorResponse(400, 'Distance cannot be negative')
@ApiErrorResponse(400, 'Trip already completed.')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Not allowed.')
@ApiErrorResponse(403, 'Only active drivers can update trips')
@ApiErrorResponse(404, 'Trip not found.')

async updateTrip(
  @Request() request,
  @Body(new ZodValidationPipe(updateTripSchema))
  body: z.infer<typeof updateTripSchema>,
) {
  const { tripId, fare, distance, currentLocation } = body;

  return this.tripsService.updateTrip(
    request.user,
    tripId,
    fare,
    distance,
    currentLocation,
  );
}









// @Patch('end')
// @UseGuards(JwtAuthGuard, StatusGuard)
// @Status('active')
// async endTrip(@Request() request,
//   @Body(new ZodValidationPipe(endTripSchema))
//   body: z.infer<typeof endTripSchema>,
// ) {
//   const { tripId, fare, distance, dropoffLocation, currentLocation } = body;

//   return this.tripsService.endTrip(
//     request.user,
//     tripId,
//     fare,
//     distance,
//     dropoffLocation,
//     currentLocation, 
//   );
// }



@Patch('end')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'End and complete an ongoing trip',
  description:
    'Finalizes the trip by setting status to "done", recording final fare, distance, dropoff location, and duration in minutes.',
})
@ApiBody({
  type: EndTripDto,
})
@ApiSuccessResponse('Trip completed successfully.', EndTripResponseDataDto)
@ApiErrorResponse(400, 'Invalid trip ID format')
@ApiErrorResponse(400, 'Fare must be positive')
@ApiErrorResponse(400, 'Distance cannot be negative')
@ApiErrorResponse(400, 'Dropoff location is required when ending trip')
@ApiErrorResponse(400, 'Dropoff location must be 255 characters or less')
@ApiErrorResponse(400, 'Trip has already been completed or canceled.')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Only active drivers can end trips')
@ApiErrorResponse(403, 'You are not allowed to end this trip.')
@ApiErrorResponse(404, 'Trip not found.')

async endTrip(
  @Request() request,
  @Body(new ZodValidationPipe(endTripSchema))
  body: z.infer<typeof endTripSchema>,
) {
  const { tripId, fare, distance, dropoffLocation, currentLocation } = body;

  return this.tripsService.endTrip(
    request.user,
    tripId,
    fare,
    distance,
    dropoffLocation,
    currentLocation,
  );
}





  // @Get('history')
  // async getTripHistory(
  //   @Request() req,
  //   @Query(new ZodValidationPipe(pageAndLimitSchema))
  //   query: z.infer<typeof pageAndLimitSchema>,
  // ) {
  //   const { page, limit } = query;
  //   const driverId = req.user.id;
  //   return this.tripsService.getTripHistory(driverId, Number(page), Number(limit));
  // }


@Get('history')
@UseGuards(JwtAuthGuard) // No StatusGuard needed — history should be available even if offline
@ApiOperation({
  summary: "Get driver's trip history",
})
@ApiQuery({
  type: PageAndLimitDto,        // ← This is all you need!
  required: false,              // because both fields have defaults
  description: 'Pagination parameters (both optional due to defaults)',
})
@ApiSuccessResponse('Trip history retrieved successfully.', TripHistoryResponseDataDto)
@ApiErrorResponse(400, 'Page must be >= 1')
@ApiErrorResponse(400, 'Limit must be between 1 and 100')
@ApiErrorResponse(401, 'Unauthorized')

async getTripHistory(
  @Request() req,
  @Query(new ZodValidationPipe(pageAndLimitSchema))
  query: z.infer<typeof pageAndLimitSchema>,
) {
  const { page, limit } = query;
  const driverId = req.user.id;
  return this.tripsService.getTripHistory(driverId, Number(page), Number(limit));
}







  
// @Get('active-trips-admin')
// async getActiveTrips(
//   @Query('name') name?: string,
//   @Query('phoneNumber') phoneNumber?: string,
//   @Query('page') page?: string,
//   @Query('limit') limit?: string,
//   @Query('lat') lat?: string,    // optional latitude
//   @Query('lng') lng?: string,    // optional longitude
// ) {
//   return this.tripsService.getActiveTrips({
//     name,
//     phoneNumber,
//     page: page ? parseInt(page) : undefined,
//     limit: limit ? parseInt(limit) : undefined,
//     centerLat: lat ? parseFloat(lat) : undefined,
//     centerLng: lng ? parseFloat(lng) : undefined,
//   });
// }



@Get('active-trips-admin')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get all active trips (Admin only)',
  description:
    'Returns currently active trips sorted by distance from company center (or custom lat/lng).\n' +
    'Supports filtering by driver name/phone.',
})
@ApiQuery({
  type: AdminActiveTripsQueryDto,
  required: false,
  description: 'All parameters are optional. Distance is calculated from company HQ unless lat/lng provided.',
})
@ApiSuccessResponse('Active trips retrieved successfully.', ActiveTripsAdminResponseDataDto)
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')

async getActiveTrips(
  @Query(new ZodValidationPipe(adminActiveTripsQuerySchema))
  query: AdminActiveTripsQueryDto,
) {
  const { page, limit, lat, lng, name, phoneNumber } = query;

  return this.tripsService.getActiveTrips({
    name,
    phoneNumber,
    page,
    limit,
    centerLat: lat,
    centerLng: lng,
  });
}
  
  
  
  
  
  
// @Get('trip-history-admin')
// async getTripHistoryAdmin(
//   @Query('name') name?: string,
//     @Query('phoneNumber') phoneNumber?: string,
//     @Query('status') status?: string,
//     @Query('fareMin') fareMin?: string,
//     @Query('fareMax') fareMax?: string,
//     @Query('distanceMin') distanceMin?: string,
//     @Query('distanceMax') distanceMax?: string,
//     @Query('page') page?: string,
//     @Query('limit') limit?: string,
//   ) {
//     return this.tripsService.getTripHistoryAdmin({
//       name,
//       phoneNumber,
//       status,
//       fareMin: fareMin ? Number(fareMin) : undefined,
//       fareMax: fareMax ? Number(fareMax) : undefined,
//       distanceMin: distanceMin ? Number(distanceMin) : undefined,
//       distanceMax: distanceMax ? Number(distanceMax) : undefined,
//       page: page ? Number(page) : 1,
//       limit: limit ? Number(limit) : 10,
//     });
//   }


@Get('trip-history-admin')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get full trip history (Admin only)',
  description:
    'Powerful filtering by driver name, phone, status, fare range, distance range.\n' +
    'Perfect for analytics, fraud detection, and reporting.',
})
@ApiQuery({
  type: AdminTripHistoryQueryDto,
  required: false,
  description: 'All filters are optional. Combine as needed.',
})
@ApiSuccessResponse('Trip history retrieved successfully.', TripHistoryAdminResponseDataDto)
@ApiErrorResponse(400, 'Invalid query parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')

async getTripHistoryAdmin(
  @Query(new ZodValidationPipe(adminTripHistoryQuerySchema))
  query: AdminTripHistoryQueryDto,
) {
  const {
    name,
    phoneNumber,
    status,
    fareMin,
    fareMax,
    distanceMin,
    distanceMax,
    page,
    limit,
  } = query;

  return this.tripsService.getTripHistoryAdmin({
    name,
    phoneNumber,
    status,
    fareMin,
    fareMax,
    distanceMin,
    distanceMax,
    page,
    limit,
  });
}









  // @Get('admin/:tripId')
  // async getTripDetail(@Param('tripId') tripId: string) {
  //   return this.tripsService.getTripDetail(tripId);
  // }




  @Get('admin/:tripId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get detailed trip information (Admin only)',
  description:
    'Fetches full trip details including driver personal info (license, emergency contact) from user-service.\n' +
    'Perfect for support, fraud investigation, and customer service.',
})
@ApiParam({
  name: 'tripId',
  type: String,
  description: 'UUID of the trip',
  example: 'trip_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiSuccessResponse('Trip details retrieved successfully.', TripDetailAdminResponseDataDto)
@ApiErrorResponse(400, 'Invalid trip ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Trip not found')

async getTripDetail(
  @Param(new ZodValidationPipe(tripIdParamSchema))
  params: TripIdParamDto,
) {
  return this.tripsService.getTripDetail(params.tripId);
}








  // @Get('export')
  // async exportTripHistory(
  //   @Query('startDate') startDate: string,
  //   @Query('endDate') endDate: string,
  // ) {
  //   return this.tripsService.exportTripHistoryToCSV({ startDate, endDate });
  // }



@Get('export')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Export trip history to CSV (Admin only)',
})
@ApiQuery({
  type: ExportTripHistoryQueryDto,
  required: true,
  description: 'Date range in YYYY-MM-DD format (both inclusive)',
})
@ApiSuccessResponse('CSV export generated successfully.', ExportTripHistoryResponseDataDto)

@ApiErrorResponse(400, 'startDate must be in YYYY-MM-DD format')
@ApiErrorResponse(400, 'endDate must be in YYYY-MM-DD format')
@ApiErrorResponse(400, 'endDate cannot be earlier than startDate')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')

async exportTripHistory(
  @Query(new ZodValidationPipe(exportTripHistoryQuerySchema))
  query: ExportTripHistoryQueryDto,
) {
  return this.tripsService.exportTripHistoryToCSV(query);
}





  // @Get('driver-trips/:driverId')
  // async getDriverTrips(
  //   @Param('driverId') driverId: string,
  //   @Query('page') page = '1',
  //   @Query('limit') limit = '10',
  // ) {
  //   return this.tripsService.getDriverTrips(driverId, Number(page), Number(limit));
  // }



  @Get('driver-trips/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: "Get a driver's complete trip history (Admin only)",
  description: 'Paginated list of all trips completed by a specific driver.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  description: 'UUID of the driver',
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiQuery({
  type: DriverTripsQueryDto,
  required: false,
  description: 'Pagination parameters',
})
@ApiSuccessResponse("Driver's trip history retrieved successfully.", DriverTripsResponseDataDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(400, 'Page must be >= 1')
@ApiErrorResponse(400, 'Limit must be between 1 and 100')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Driver not found') // if you add this check

async getDriverTrips(
  @Param(new ZodValidationPipe(driverTripsParamSchema))
  params: DriverTripsParamDto,

  @Query(new ZodValidationPipe(driverTripsQuerySchema))
  query: DriverTripsQueryDto,
) {
  const { driverId } = params;
  const { page, limit } = query;

  return this.tripsService.getDriverTrips(driverId, page, limit);
}





// @Get('passenger-trips/:phoneNumber')
// async getPassengerTrips(
//   @Param('phoneNumber') phoneNumber: string,
//   @Query('status') status?: string,
//   @Query('startDate') startDate?: string,
//   @Query('endDate') endDate?: string,
//   @Query('page') page = '1',
//   @Query('limit') limit = '10',
// ) {
//   return this.tripsService.getTripsByPassenger(phoneNumber, {
//     status,
//     startDate,
//     endDate,
//     page: Number(page),
//     limit: Number(limit),
//   });
// }




@Get('passenger-trips/:phoneNumber')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: "Get all trips for a passenger (Admin only)",
  description:
    'Retrieve complete trip history for a passenger by phone number.\n' +
    'Supports filtering by status and date range.\n' +
    'Perfect for customer support and dispute resolution.',
})
@ApiParam({
  name: 'phoneNumber',
  type: String,
  description: 'Ethiopian phone number',
  example: '+251911223344',
})
@ApiQuery({
  type: PassengerTripsQueryDto,
  required: false,
  description: 'Optional filters and pagination',
})
@ApiSuccessResponse('Passenger trips retrieved successfully.', PassengerTripsResponseDataDto)

@ApiErrorResponse(400, 'Phone number must be in +2519XXXXXXXX format')
@ApiErrorResponse(400, 'Invalid date format. Use YYYY-MM-DD')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')

async getPassengerTrips(
  @Param(new ZodValidationPipe(passengerPhoneParamSchema))
  params: PassengerPhoneParamDto,

  @Query(new ZodValidationPipe(passengerTripsQuerySchema))
  query: PassengerTripsQueryDto,
) {
  const { phoneNumber } = params;
  const { status, startDate, endDate, page, limit } = query;

  return this.tripsService.getTripsByPassenger(phoneNumber, {
    status,
    startDate,
    endDate,
    page,
    limit,
  });
}



  @EventPattern('say.hi')
  handleSayHi(@Payload() data: any) {
    console.log('Received from User Service:', data.message);
  }
}
