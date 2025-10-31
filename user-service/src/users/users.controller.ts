import { Controller, Body, Patch, UseGuards, Request, Delete, Get } from '@nestjs/common';
import { UsersService } from './users.service';
import { agreementSchema, updateProfileSchema } from './schemas/driver-profile-schema';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';

@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}






  @Patch('agreement')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('initialized')
  async agree(
    @Request() request, 
    @Body(new ZodValidationPipe(agreementSchema)) body: z.infer<typeof agreementSchema>,
  ) {
    return this.userService.agreeTerms(request.user, body.agreed, body.marketingEmail);
  }







  @Delete('cancel')
  @UseGuards(JwtAuthGuard)
  @Status('agreed') 
  async cancelRegistration(@Request() request) {
    const driverId = request.user.id;
    return this.userService.cancelRegistration(driverId);
  }







  @Patch('profile')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('agreed', 'completed') 
  async updateProfile(
    @Request() request,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: z.infer<typeof updateProfileSchema>,
  ) {
    const driverId = request.user.id;
    return this.userService.updateProfile(driverId, body);
  }







  @Get('balance')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active') 
  async getBalance(@Request() request) {
    return this.userService.getDriverBalance(request.user);
  }








  @Get('sos')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active') 
  async getEmergencyPhoneNumber(@Request() request) {
    return this.userService.getEmergencyPhoneNumber(request.user);
  }








  @Get('passenger-info')
  @UseGuards(JwtAuthGuard)
  async getPassengerInfo
  (@Request() request,
  @Body() body,
) {
    return this.userService.getPassengerInfo(body.phoneNumber);
  }

  // @Patch()
  // async toggleStatus(
  //   @Body() body: { driverId: string; deviceId: string; status: 'ONLINE' | 'OFFLINE' },
  // ) {
  //   return this.driverStatusService.toggleStatus(body.driverId, body.deviceId, body.status);
  // }

}



