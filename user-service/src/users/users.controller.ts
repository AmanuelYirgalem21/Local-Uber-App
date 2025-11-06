import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException } from '@nestjs/common';
import { UsersService } from './users.service';
import { agreementSchema, updateProfileSchema, toggleStateSchema } from './schemas/driver-profile-schema';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';


@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}






  @Patch('agreement')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('initialized')
  async agree(
    @Request() request, 
    @Body(new ZodValidationPipe(agreementSchema)) body: z.infer<typeof agreementSchema>,
  ) {
    return this.usersService.agreeTerms(request.user, body.agreed, body.marketingEmail);
  }







  @Delete('cancel')
  @UseGuards(JwtAuthGuard)
  @Status('agreed') 
  async cancelRegistration(@Request() request) {
    const driverId = request.user.id;
    return this.usersService.cancelRegistration(driverId);
  }







  @Patch('profile')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('agreed', 'completed') 
  async updateProfile(
    @Request() request,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: z.infer<typeof updateProfileSchema>,
  ) {
    const driverId = request.user.id;
    return this.usersService.updateProfile(driverId, body);
  }









  @Post('passenger-info')
  @UseGuards(JwtAuthGuard)
  async getPassengerInfo
    (@Request() request,
    @Body() body,
) {
    return this.usersService.getPassengerInfo(body.phoneNumber);
  }


  


  @Patch('state')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async toggleState(
    @Request() request: any,
    @Body(new ZodValidationPipe(toggleStateSchema)) 
    body: z.infer<typeof toggleStateSchema>,
  ) {
    const { state, currentLocation } = body;
    return this.usersService.toggleDriverState(request.user, state, currentLocation);
  }




  @EventPattern('passenger.ensureExists')
  async handleEnsurePassenger(@Payload() payload: { phoneNumber: string }) {
    await this.usersService.ensurePassengerExists(payload.phoneNumber);
  }







  
  @MessagePattern('get-driver-info')
  async handleGetDriverInfo(payload: any) {
    const { driverId } = payload;
    return this.usersService.getDriverInfo(driverId);
  }


  @Post('feedback')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async submitFeedback(@Request() request, @Body() body) {
    const driverId = request.user.id;
    return this.usersService.submitFeedback(driverId, body.feedback);
  }

  @Patch('delete')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async deleteDriver(@Request() request) {
    const driverId = request.user.id;
    return this.usersService.deleteDriver(driverId);
  }








  @Patch('request-profile-update')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async requestProfileUpdate(@Request() request, @Body() body: any) {
    return this.usersService.requestProfileUpdate(request.user, body);
  }
  
  





@Get('online-drivers')
async getOnlineDrivers(
  @Query('name') name?: string,
  @Query('phoneNumber') phoneNumber?: string,
  @Query('page') page?: number,
  @Query('limit') limit?: number,
  @Query('lat') lat?: string,   // optional latitude
  @Query('lng') lng?: string,   // optional longitude
) {
  return this.usersService.getOnlineDrivers({
    name,
    phoneNumber,
    page,
    limit,
    centerLat: lat ? parseFloat(lat) : undefined,
    centerLng: lng ? parseFloat(lng) : undefined,
  });
}




@Get('drivers/admin')
async getDriversAdmin(
  @Query('name') name?: string,
  @Query('phoneNumber') phoneNumber?: string,
  @Query('status') status?: string,
  @Query('minBalance') minBalance?: number,
  @Query('maxBalance') maxBalance?: number,
  @Query('updateRequest') updateRequest?: boolean,
  @Query('sortByEarnings') sortByEarnings?: 'asc' | 'desc',
  @Query('page') page?: number,
  @Query('limit') limit?: number,
) {
  return this.usersService.getDriversAdmin({
    name,
    phoneNumber,
    status,
    minBalance,
    maxBalance,
    updateRequest,
    sortByEarnings,
    page,
    limit,
  });
}






@Get('export')
async exportDrivers(
  @Query('startDate') startDate?: string,
  @Query('endDate') endDate?: string,
) {
  return this.usersService.exportDriversToCsv({ startDate, endDate });
}


////////////
  @Get('drivers/admin/:driverId')
  async getDriverDetails(@Param('driverId') driverId: string) {
    return this.usersService.getDriverDetails(driverId);
  }




    @Get('profile-pending/:driverId')
  async getDriverProfilePending(@Param('driverId') driverId: string) {
    const result = await this.usersService.getDriverProfilePending(driverId);
    if (!result) throw new NotFoundException('No pending driver profile update found.');
    return result;
  }




    @Get('vehicle-pending/:driverId')
  async getVehicleProfilePending(@Param('driverId') driverId: string) {
    const result = await this.usersService.getVehicleProfilePending(driverId);
    if (!result) throw new NotFoundException('No pending vehicle update found.');
    return result;
  }



  @Patch('profile/:driverId/approve')
  async approveDriverProfile(@Param('driverId') driverId: string) {
    return this.usersService.approveDriverProfile(driverId);
  }

  @Patch('profile/:driverId/reject')
  async rejectDriverProfile(
    @Param('driverId') driverId: string,
    @Body('rejectionReason') rejectionReason: string,
  ) {
    return this.usersService.rejectDriverProfile(driverId, rejectionReason);
  }

  @Patch('vehicle/:driverId/approve')
  async approveVehicleProfile(@Param('driverId') driverId: string) {
    return this.usersService.approveVehicleProfile(driverId);
  }

  @Patch('vehicle/:driverId/reject')
  async rejectVehicleProfile(
    @Param('driverId') driverId: string,
    @Body('rejectionReason') rejectionReason: string,
  ) {
    return this.usersService.rejectVehicleProfile(driverId, rejectionReason);
  }



    @Get()
  async getDrivers(
    @Query('status') status?: string,
    @Query('productionYear') productionYear?: string,
    @Query('seatCount') seatCount?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.usersService.getDrivers({
      status,
      productionYear: productionYear ? Number(productionYear) : undefined,
      seatCount: seatCount ? Number(seatCount) : undefined,
      page: Number(page),
      limit: Number(limit),
    });
  }


  @Get('send-hi')
  async sendHi() {
    return this.usersService.sendHiToTripService();
  }


}



