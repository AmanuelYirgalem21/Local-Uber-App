import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Post, Query } from '@nestjs/common';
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

}
