import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Post, Query, Param } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { TripsService } from './trips.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { EventPattern } from '@nestjs/microservices';


@Controller('trips')
export class TripsController {
  constructor(private readonly tripsService: TripsService) {}

  // @UseGuards(JwtAuthGuard)
  // @Get('summary/today')
  // async getTodaySummary(@Request() request) {
  //   const driverId = request.user.id;
  //   return this.tripsService.getTodaySummary(driverId);
  // }

  // @UseGuards(JwtAuthGuard)
  // @Get('passenger-info')
  // async getPassengerInfo(@Request() request) {
  //   const driverId = request.user.id;
  //   return this.tripsService.getTodaySummary(driverId);
  // }




  @EventPattern('driver-activated')
  async handleDriverActivated(payload: any) {
    return this.tripsService.createOrUpdateDriver(payload);
  }
  










  
  @MessagePattern('driver.state.change')
  async handleDriverStateChange(payload: any) {
    return this.tripsService.createOrUpdateDriver(payload);
  }











  @MessagePattern('check-driver-trip')
  async checkDriverTrip(payload: any) {
    return this.tripsService.checkDriverTrip(payload.driverId);
  }












  @Get('summary')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async getTripSummary(@Request() request) {
    const { id: driverId, deviceId } = request.user;
    return this.tripsService.getTripSummary(request.user);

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











  @Patch('update')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async updateTrip(@Request() request, @Body() body: any) {
    const { tripId, fare, distance, routePoints } = body;
    return this.tripsService.updateTrip(
      request.user,
      tripId,
      fare,
      distance,
      routePoints,
    );
  }









  @Patch('end')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async endTrip(@Request() request, @Body() body: any) {
    const { tripId, fare, distance, dropoffLocation, routePoints } = body;
    return this.tripsService.endTrip(
      request.user,
      tripId,
      fare,
      distance,
      dropoffLocation,
      routePoints,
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







  // @Get('active-trips')
  // async getActiveTrips(
  //   @Query('name') name?: string,
  //   @Query('phoneNumber') phoneNumber?: string,
  //   @Query('page') page?: string,
  //   @Query('limit') limit?: string,
  // ) {
  //   return this.tripsService.getActiveTrips({
  //     name,
  //     phoneNumber,
  //     page: page ? parseInt(page) : undefined,
  //     limit: limit ? parseInt(limit) : undefined,
  //   });
  // }
  
  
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

}
