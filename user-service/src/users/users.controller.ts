import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post } from '@nestjs/common';
import { UsersService } from './users.service';
import { agreementSchema, updateProfileSchema } from './schemas/driver-profile-schema';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern } from '@nestjs/microservices';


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









  @Get('passenger-info')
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
    @Query('state') state: 'online' | 'offline',
  ) {
    return this.usersService.toggleDriverState(request.user, state );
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
  
  



//   @Get('online-drivers')
//   async getOnlineDrivers(
//     @Query('name') name?: string,
//     @Query('phoneNumber') phoneNumber?: string,
//     @Query('page') page?: number,
//     @Query('limit') limit?: number,
//   ) {
//     return this.usersService.getOnlineDrivers({ name, phoneNumber, page, limit });
// }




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




}



