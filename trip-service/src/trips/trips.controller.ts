import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Post } from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { TripsService } from './trips.service';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { EventPattern } from '@nestjs/microservices';


@Controller('trips')
export class TripsController {
  constructor(private readonly tripService: TripsService) {}

  // @UseGuards(JwtAuthGuard)
  // @Get('summary/today')
  // async getTodaySummary(@Request() request) {
  //   const driverId = request.user.id;
  //   return this.tripService.getTodaySummary(driverId);
  // }

  // @UseGuards(JwtAuthGuard)
  // @Get('passenger-info')
  // async getPassengerInfo(@Request() request) {
  //   const driverId = request.user.id;
  //   return this.tripService.getTodaySummary(driverId);
  // }




  @EventPattern('driver-activated')
  async handleDriverActivated(payload: any) {
    return this.tripService.createOrUpdateDriver(payload);
  }
  
  
  @MessagePattern('driver.state.change')
  async handleDriverStateChange(payload: any) {
    return this.tripService.createOrUpdateDriver(payload);
  }

  @MessagePattern('check-driver-trip')
  async checkDriverTrip(payload: any) {
    return this.tripService.checkDriverTrip(payload.driverId);
  }


  @Get('summary')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async getTripSummary(@Request() request) {
    const { id: driverId, deviceId } = request.user;
    return this.tripService.getTripSummary(request.user);

  }



  @Post('start')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async startTrip(@Request() request, @Body() body: any) {
    return this.tripService.startTrip(request.user, body.phoneNumber, body.pickupLocation, body.pickupAt, body.dropoffLocation);
  }




  @Patch('update')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async updateTrip(@Request() request, @Body() body: any) {
    const { fare, distance, routePoints } = body;

    return this.tripService.updateTrip(
      request.user,
      fare,
      distance,
      routePoints,
    );
  }


  @Patch('end')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async endTrip(@Request() request, @Body() body: any) {
    const { fare, distance, dropoffLocation  } = body;
    return this.tripService.endTrip(request.user, fare, distance, dropoffLocation);
  }

}
