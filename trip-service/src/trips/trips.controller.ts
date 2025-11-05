import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Post, Query, Param} from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { TripsService } from './trips.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { EventPattern, Payload } from '@nestjs/microservices';
import { driverActivatedSchema, driverStateChangeSchema, checkDriverTripSchema } from './schemas/driver-schema';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';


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





  @EventPattern('passenger.created')
  async handleNewPassengerEvent(@Payload() payload: { id: string; phoneNumber: string; photo?: string }) {
    await this.tripsService.createPassengerCopy(payload);
  }







  @Post('start')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async startTrip(@Request() request, @Body() body: any) {
    const { phoneNumber, pickupLocation, pickupAt, dropoffLocation } = body;
    return this.tripsService.startTrip(
      request.user,
      phoneNumber,
      pickupLocation,
      pickupAt,
      dropoffLocation,
    );
  }











  // @Patch('update')
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @Status('active')
  // async updateTrip(@Request() request, @Body() body: any) {
  //   const { tripId, fare, distance, routePoints, currentLocation  } = body;
  //   return this.tripsService.updateTrip(
  //     request.user,
  //     tripId,
  //     fare,
  //     distance,
  //     routePoints,
  //     currentLocation,
  //   );
  // }



  @Patch('update')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async updateTrip(
    @Request() request,
    @Body() body: {
      tripId: string;
      fare: number;
      distance: number;
      currentLocation: { lat: number; lng: number };
    },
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








//   @Patch('end')
//   @UseGuards(JwtAuthGuard, StatusGuard)
//   @Status('active')
//   async endTrip(@Request() request, @Body() body: any) {
//     const { tripId, fare, distance, dropoffLocation, routePoints } = body;
//     return this.tripsService.endTrip(
//       request.user,
//       tripId,
//       fare,
//       distance,
//       dropoffLocation,
//       routePoints,
//   );  
// }



@Patch('end')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
async endTrip(@Request() request, @Body() body: any) {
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






  @Get('history')
  async getTripHistory(
    @Request() req,
    @Query('page') page = 1,
    @Query('limit') limit = 10,
  ) {
    const driverId = req.user.id;
    return this.tripsService.getTripHistory(driverId, Number(page), Number(limit));
  }






  
  @Get('active-trips')
async getActiveTrips(
  @Query('name') name?: string,
  @Query('phoneNumber') phoneNumber?: string,
  @Query('page') page?: string,
  @Query('limit') limit?: string,
  @Query('lat') lat?: string,    // optional latitude
  @Query('lng') lng?: string,    // optional longitude
) {
  return this.tripsService.getActiveTrips({
    name,
    phoneNumber,
    page: page ? parseInt(page) : undefined,
    limit: limit ? parseInt(limit) : undefined,
    centerLat: lat ? parseFloat(lat) : undefined,
    centerLng: lng ? parseFloat(lng) : undefined,
  });
}
  
  
  
  
  
  
  
  async getTripHistoryAdmin(
    @Query('name') name?: string,
    @Query('phoneNumber') phoneNumber?: string,
    @Query('status') status?: string,
    @Query('fareMin') fareMin?: string,
    @Query('fareMax') fareMax?: string,
    @Query('distanceMin') distanceMin?: string,
    @Query('distanceMax') distanceMax?: string,
    @Query('page') page?: string,
    @Query('limit') limit?: string,
  ) {
    return this.tripsService.getTripHistoryAdmin({
      name,
      phoneNumber,
      status,
      fareMin: fareMin ? Number(fareMin) : undefined,
      fareMax: fareMax ? Number(fareMax) : undefined,
      distanceMin: distanceMin ? Number(distanceMin) : undefined,
      distanceMax: distanceMax ? Number(distanceMax) : undefined,
      page: page ? Number(page) : 1,
      limit: limit ? Number(limit) : 10,
    });
  }




  @Get(':tripId/detail')
  async getTripDetail(@Param('tripId') tripId: string) {
    return this.tripsService.getTripDetail(tripId);
  }




  @Get('export')
  async exportTripHistory(
    @Query('startDate') startDate: string,
    @Query('endDate') endDate: string,
  ) {
    return this.tripsService.exportTripHistoryToCSV({ startDate, endDate });
  }




  // @Get('online-drivers')
  // async getOnlineDrivers(
  //   @Query('name') name?: string,
  //   @Query('phoneNumber') phoneNumber?: string,
  //   @Query('page') page?: number,
  //   @Query('limit') limit?: number
  // ) {
  //   return this.tripsService.getOnlineDrivers({ name, phoneNumber, page, limit });
  // }



  @Get('driver/:driverId')
  async getDriverTrips(
    @Param('driverId') driverId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.tripsService.getDriverTrips(driverId, Number(page), Number(limit));
  }





  @EventPattern('say.hi')
  handleSayHi(@Payload() data: any) {
    console.log('Received from User Service:', data.message);
  }
}
