import { Controller, Body, Patch, UseGuards, Request, Delete, Get } from '@nestjs/common';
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

  // @MessagePattern({ cmd: 'say-hi' })
  // handleSayHi(payload: any) {
  //   console.log('Received from UserService:', payload.message);
  //   return this.tripService.receiveHi(payload.message);
  // }



  @EventPattern('driver-activated')
  async handleDriverActivated(payload: any) {
    console.log('Driver activated:', payload);
    return this.tripService.createOrUpdateDriver(payload);
  }



    @MessagePattern('check-driver-trip')
  async checkDriverTrip(payload: any) {
    return this.tripService.checkDriverTrip(payload.driverId);
  }

  @EventPattern('driver-state-changed')
  async driverStateChanged(payload: any) {
    return this.tripService.handleDriverStateChanged(payload);
  }
}
