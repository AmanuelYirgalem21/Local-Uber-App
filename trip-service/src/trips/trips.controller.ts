import { Controller, Body, Patch, UseGuards, Request, Delete, Get } from '@nestjs/common';
import { TripService } from './trips.service';,
import { JwtService } from '@nestjs/jwt';


@Controller('trips')
export class TripsController {
  constructor(private readonly tripService: TripService) {}

  @UseGuards(JwtAuthGuard)
  @Get('summary/today')
  async getTodaySummary(@Request() request) {
    const driverId = request.user.id;
    return this.tripService.getTodaySummary(driverId);
  }

  @UseGuards(JwtAuthGuard)
  @Get('passenger-info')
  async getPassengerInfo(@Request() request) {
    const driverId = request.user.id;
    return this.tripService.getTodaySummary(driverId);
  }




}
