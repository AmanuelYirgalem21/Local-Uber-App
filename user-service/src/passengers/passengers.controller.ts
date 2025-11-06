import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';
import { PassengersService } from './passengers.service';

@Controller('passengers')
export class PassengersController {
    constructor (private readonly passengersService: PassengersService){}



@Get('passengers')
async getPassengers(
  @Query('phoneNumber') phoneNumber?: string,
  @Query('minTrips') minTrips?: string,
  @Query('maxTrips') maxTrips?: string,
  @Query('ltTrips') ltTrips?: string,
  @Query('gtTrips') gtTrips?: string,
  @Query('minSpent') minSpent?: string,
  @Query('maxSpent') maxSpent?: string,
  @Query('ltSpent') ltSpent?: string,
  @Query('gtSpent') gtSpent?: string,
  @Query('page') page = '1',
  @Query('limit') limit = '10',
) {
  return this.passengersService.getPassengers({
    phoneNumber,
    minTrips: minTrips ? Number(minTrips) : undefined,
    maxTrips: maxTrips ? Number(maxTrips) : undefined,
    ltTrips: ltTrips ? Number(ltTrips) : undefined,
    gtTrips: gtTrips ? Number(gtTrips) : undefined,
    minSpent: minSpent ? Number(minSpent) : undefined,
    maxSpent: maxSpent ? Number(maxSpent) : undefined,
    ltSpent: ltSpent ? Number(ltSpent) : undefined,
    gtSpent: gtSpent ? Number(gtSpent) : undefined,
    page: Number(page),
    limit: Number(limit),
  });

}




@Get('export-passengers')
async exportPassengers(
  @Query('firstTripOn') firstTripOn?: string,
  @Query('lastTripOn') lastTripOn?: string,
  @Query('startDate') startDate?: string,
  @Query('endDate') endDate?: string,
) {
  return this.passengersService.exportPassengersToCsv({
    firstTripOn,
    lastTripOn,
    startDate,
    endDate,
  });
}

}
