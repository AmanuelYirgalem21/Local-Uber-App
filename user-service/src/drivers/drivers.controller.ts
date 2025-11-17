import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { DriversService } from './drivers.service';
import { agreementSchema, updateProfileSchema, toggleStateSchema, activateCodeSchema, passengerPhoneNumberSchema, submitFeedbackSchema, requestProfileUpdateSchema, onlineDriversAdminQuerySchema
 } from './schemas/driver-profile-schema';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiConsumes, ApiQuery } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';
import { AgreeTermsDataDto, 
  UpdateProfileDataDto, 
  RejectedResponseDataDto, 
  PendingReviewResponseDataDto, 
  UnderReviewResponseDataDto, 
  ActivateResponseDataDto, 
  PassengerRetrievedDataDto, 
  PassengerCreatedDataDto,
  ToggleStateBasicResponseDto,
  ToggleStateSwitchedDataDto,
  SubmitFeedbackSuccessDto,
  DeleteDriverSuccessDto,
  ProfileUpdateResponseDataDto,
  OnlineDriversAdminResponseDataDto


 } from './responses/drivers-response';
import { AgreementDto, UpdateProfileDto, ActivateCodeDto, PassengerPhoneNumberDto, toggleStateSchemaDto, SubmitFeedbackDto, RequestProfileUpdateDto, OnlineDriversAdminQueryDto } from './schemas/driver-profile-schema';







@Controller('drivers')
export class DriversController {
  constructor(private readonly driversService: DriversService) {}



  @Patch('agreement')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('initialized')
  @ApiOperation({ summary: 'Accept terms & conditions' })
  @ApiBody({ type: AgreementDto })
  @ApiSuccessResponse('Terms agreed successfully.', AgreeTermsDataDto)
  @ApiErrorResponse(400, 'You must agree to the terms and conditions to continue.')
  @ApiErrorResponse(401, 'Unauthorized')
  @ApiErrorResponse(403, 'Only drivers in initialized state can accept terms')
  async agree(
    @Request() request,
    @Body(new ZodValidationPipe(agreementSchema)) body: z.infer<typeof agreementSchema>,
  ) {
    return this.driversService.agreeTerms(request.user, body.agreed, body.marketingEmail);
  }






  @Delete('cancel-registration')
  @UseGuards(JwtAuthGuard)
  @Status('agreed')
  @ApiOperation({ summary: 'Permanently cancel driver registration' })
  @ApiSuccessResponse('Registration cancelled successfully') 
  @ApiErrorResponse(401, 'Unauthorized')
  @ApiErrorResponse(403, 'Forbidden - only agreed drivers can cancel')
  @ApiErrorResponse(404, 'Driver not found')
  async cancelRegistration(@Request() req) {
    return this.driversService.cancelRegistration(req.user.driverId);
  }






  @Patch('profile')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('agreed', 'completed')
  @UseInterceptors(FileUploadInterceptor(['photo', 'vehiclePhoto']))
  @ApiOperation({ summary: 'Complete driver profile (personal + vehicle info)' })
  @ApiConsumes('multipart/form-data')
  @ApiBody({
    description: 'Profile update with optional file uploads',
    type: UpdateProfileDto,
  })
  @ApiSuccessResponse('Profile updated successfully', UpdateProfileDataDto)
  @ApiErrorResponse(400, 'Validation failed')
  @ApiErrorResponse(401, 'Unauthorized')
  @ApiErrorResponse(403, 'Only drivers in agreed or completed status can update profile')
  @ApiErrorResponse(404, 'Driver not found')           
  @ApiErrorResponse(413, 'File too large')
  @ApiErrorResponse(415, 'Unsupported file type')
  @ApiErrorResponse(500, 'Failed to upload file to S3')
  async updateProfile(
    @Request() request,
    @Body(new ZodValidationPipe(updateProfileSchema))
    body: z.infer<typeof updateProfileSchema>,
    @UploadedFiles()
    files: {
      photo?: Express.Multer.File[];
      vehiclePhoto?: Express.Multer.File[];
    },
  ) {
    const driverId = request.user.id;
    return this.driversService.updateProfile(driverId, body, files);
  }








  @Get('activation-status')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('rejected', 'approved', 'completed')
  @ApiOperation({ summary: 'Get current activation/approval status' })
  @ApiSuccessResponse('Your activation request has been rejected.', RejectedResponseDataDto)
  @ApiSuccessResponse('Please wait until the admin reviews your request.', PendingReviewResponseDataDto)
  @ApiSuccessResponse('Activation status retrieved successfully.', UnderReviewResponseDataDto)
  @ApiErrorResponse(401, 'Unauthorized')
  @ApiErrorResponse(403, 'Forbidden - invalid driver status')
  async activationStatus(@Request() request: any) {
    const { id, status, rejectionReason } = request.user;
    return this.driversService.activationStatus(id, status, rejectionReason);
  }








@Patch('activate')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('approved')
@ApiOperation({ summary: 'Activate driver account using 8-digit code'})
@ApiBody({
  description: '8-digit activation code',
  type: ActivateCodeDto
})
@ApiSuccessResponse('Driver activated successfully.', ActivateResponseDataDto)
@ApiErrorResponse(400, 'Code must be exactly 8 digits')
@ApiErrorResponse(401, 'Unauthorized / Invalid or expired activation code')
@ApiErrorResponse(403, 'Only drivers in approved status can activate')
@ApiErrorResponse(404, 'No valid activation code found')
async activate(
  @Request() request: any,
  @Body(new ZodValidationPipe(activateCodeSchema)) body: z.infer<typeof activateCodeSchema>,
) {
  return this.driversService.activate(request.user, body.code);
}
  







//   @Post('passenger-info')
//   @UseGuards(JwtAuthGuard, StatusGuard)
//   @Status('active')
//   async getPassengerInfo(
//     @Request() request,
//     @Body(new ZodValidationPipe(passengerPhoneNumberSchema)) body: z.infer<typeof passengerPhoneNumberSchema>,
// ) {
//     return this.driversService.getPassengerInfo(body.phoneNumber);
//   }







@Post('passenger-info')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({ 
  summary: 'Get or create passenger by phone number',
  description: 'If the passenger exists → returns full info. If not → creates and returns basic info.',
})
@ApiBody({ 
  type: PassengerPhoneNumberDto,
  description: 'Phone number must be in Ethiopian format: +251 followed by 9 digits',
})
@ApiSuccessResponse('Passenger created successfully.', PassengerCreatedDataDto)
@ApiSuccessResponse('Passenger retrieved successfully.', PassengerRetrievedDataDto)
@ApiErrorResponse(400, 'Invalid phone number format. Use +2519XXXXXXXX')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Only active drivers can access this endpoint')

async getPassengerInfo(
  @Request() request,
  @Body(new ZodValidationPipe(passengerPhoneNumberSchema)) 
  body: z.infer<typeof passengerPhoneNumberSchema>,
) {
  return this.driversService.getPassengerInfo(body.phoneNumber);
}


  





@Patch('toggle-state')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({ summary: 'Toggle driver online/offline state'})
@ApiBody({ type: toggleStateSchemaDto })
@ApiSuccessResponse('You are already online', ToggleStateBasicResponseDto)
@ApiSuccessResponse('Device is now online', ToggleStateBasicResponseDto)
@ApiSuccessResponse('Device is now offline', ToggleStateBasicResponseDto)
@ApiSuccessResponse('Device is already offline', ToggleStateBasicResponseDto)
@ApiSuccessResponse(
  'Device switched online and previous online device set offline',
  ToggleStateSwitchedDataDto,
)
@ApiErrorResponse(400, "You can't go online. Another device has an active trip")
@ApiErrorResponse(400, "You can't go offline while in an active trip")
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Only active drivers can toggle state')
@ApiErrorResponse(404, 'Driver device not found')
async toggleState(
  @Request() request: any,
  @Body(new ZodValidationPipe(toggleStateSchema))
  body: z.infer<typeof toggleStateSchema>,
) {
  const { state, currentLocation } = body;
  return this.driversService.toggleDriverState(request.user, state, currentLocation);
}
  




  @EventPattern('passenger.ensureExists')
  async handleEnsurePassenger(@Payload() payload: { phoneNumber: string }) {
    await this.driversService.ensurePassengerExists(payload.phoneNumber);
  }







  
  @MessagePattern('get-driver-info')
  async handleGetDriverInfo(payload: any) {
    const { driverId } = payload;
    return this.driversService.getDriverInfo(driverId);
  }



/////////////------------

  // @Post('feedback')
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @Status('active')
  // async submitFeedback(@Request() request, @Body() body) {
  //   const driverId = request.user.id;
  //   return this.driversService.submitFeedback(driverId, body.feedback);
  // }



@Post('feedback')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'Submit feedback from driver',
  description:
    'Allows active drivers to send feedback, bug reports, or suggestions directly to the Macha Taxi team.',
})
@ApiBody({
  type: SubmitFeedbackDto,
})
@ApiSuccessResponse('Feedback submitted successfully.', SubmitFeedbackSuccessDto)
@ApiErrorResponse(400, 'Feedback cannot be empty')
@ApiErrorResponse(400, 'Feedback must be 1000 characters or less')
@ApiErrorResponse(400, 'Driver not found')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Only active drivers can submit feedback')

async submitFeedback(
  @Request() request,
  @Body(new ZodValidationPipe(submitFeedbackSchema))
  body: SubmitFeedbackDto,
) {
  const driverId = request.user.id;
  return this.driversService.submitFeedback(driverId, body.feedback);
}








  // @Patch('delete')
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @Status('active')
  // async deleteDriver(@Request() request) {
  //   const driverId = request.user.id;
  //   return this.driversService.deleteDriver(driverId);
  // }





@Patch('delete')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'Soft-delete driver account',
})
@ApiSuccessResponse('Driver deleted successfully.', DeleteDriverSuccessDto)

@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Only active drivers can delete their account')
@ApiErrorResponse(404, 'Driver not found')

async deleteDriver(@Request() request) {
  const driverId = request.user.id;
  return this.driversService.deleteDriver(driverId);
}




  
  
// @Patch('request-profile-update')
//   @UseGuards(JwtAuthGuard, StatusGuard)
//   @Status('active')
//   @UseInterceptors(FileUploadInterceptor(['photo', 'vehiclePhoto']))
//   async requestProfileUpdate(
//     @Request() request,
//     @Body() body: any,
//     @UploadedFiles()
//     files: { photo?: Express.Multer.File[]; vehiclePhoto?: Express.Multer.File[] },
//   ) {
//     return this.driversService.requestProfileUpdate(request.user, body, files);
//   }





@Patch('request-profile-update')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@UseInterceptors(FileUploadInterceptor(['photo', 'vehiclePhoto']))
@ApiOperation({
  summary: 'Request profile update (with photos)',
})
@ApiConsumes('multipart/form-data')
@ApiBody({
  description: 'Profile + vehicle updates + optional photo uploads',
  type: RequestProfileUpdateDto,
})
@ApiSuccessResponse(
  'Profile update submitted successfully and pending admin approval',
  ProfileUpdateResponseDataDto,
)
@ApiErrorResponse(400, 'Invalid phone number format')
@ApiErrorResponse(400, 'Invalid plate number format')
@ApiErrorResponse(400, 'Only JPG/PNG images allowed')
@ApiErrorResponse(400, 'File too large (max 5MB)')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Only active drivers can update profile')

async requestProfileUpdate(
  @Request() request,
  @Body(new ZodValidationPipe(requestProfileUpdateSchema))
  body: RequestProfileUpdateDto,

  @UploadedFiles()
  files: { photo?: Express.Multer.File[]; vehiclePhoto?: Express.Multer.File[] },
) {
  return this.driversService.requestProfileUpdate(request.user, body, files);
}









// @Get('online-drivers-admin')
// async getOnlineDrivers(
//   @Query('name') name?: string,
//   @Query('phoneNumber') phoneNumber?: string,
//   @Query('page') page?: number,
//   @Query('limit') limit?: number,
//   @Query('lat') lat?: string,   // optional latitude
//   @Query('lng') lng?: string,   // optional longitude
// ) {
//   return this.driversService.getOnlineDrivers({
//     name,
//     phoneNumber,
//     page,
//     limit,
//     centerLat: lat ? parseFloat(lat) : undefined,
//     centerLng: lng ? parseFloat(lng) : undefined,
//   });
// }






@Get('online-drivers-admin')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get all online drivers (Admin only)',
  description:
    'Real-time list of online drivers with distance from company HQ (or custom lat/lng).\n' +
    'Includes fleet stats: total online, active trips.\n' +
    'Perfect for dispatch, monitoring, and analytics.',
})
@ApiQuery({
  type: OnlineDriversAdminQueryDto,
  required: false,
  description: 'All filters optional. Distance from company HQ unless lat/lng provided.',
})
@ApiSuccessResponse('Online drivers retrieved successfully.', OnlineDriversAdminResponseDataDto)
@ApiErrorResponse(400, 'Invalid phone number format')
@ApiErrorResponse(400, 'Invalid latitude/longitude')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')

async getOnlineDrivers(
  @Query(new ZodValidationPipe(onlineDriversAdminQuerySchema))
  query: OnlineDriversAdminQueryDto,
) {
  const { name, phoneNumber, page, limit, lat, lng } = query;

  return this.driversService.getOnlineDrivers({
    name,
    phoneNumber,
    page,
    limit,
    centerLat: lat,
    centerLng: lng,
  });
}




@Get('drivers-admin')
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
  return this.driversService.getActiveDrivers({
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






@Get('export-active-drivers')
async exportDrivers(
  @Query('startDate') startDate?: string,
  @Query('endDate') endDate?: string,
) {
  return this.driversService.exportActiveDriversToCsv({ startDate, endDate });
}


////////////
  @Get('admin/:driverId')
  async getDriverDetails(@Param('driverId') driverId: string) {
    return this.driversService.getDriverDetails(driverId);
  }




  @Get('profile-pending/:driverId')
  async getDriverProfilePending(@Param('driverId') driverId: string) {
    const result = await this.driversService.getDriverProfilePending(driverId);
    if (!result) throw new NotFoundException('No pending driver profile update found.');
    return result;
  }




    @Get('vehicle-pending/:driverId')
  async getVehicleProfilePending(@Param('driverId') driverId: string) {
    const result = await this.driversService.getVehicleProfilePending(driverId);
    if (!result) throw new NotFoundException('No pending vehicle update found.');
    return result;
  }






  @Patch('approve-profile-request/:driverId')
  async approveDriverProfile(@Param('driverId') driverId: string) {
    return this.driversService.approveDriverProfile(driverId);
  }







  @Patch('reject-profile-request/:driverId')
  async rejectDriverProfile(
    @Param('driverId') driverId: string,
    @Body('rejectionReason') rejectionReason: string,
  ) {
    return this.driversService.rejectDriverProfile(driverId, rejectionReason);
  }







  @Patch('approve-vehicle-request/:driverId')
  async approveVehicleProfile(@Param('driverId') driverId: string) {
    return this.driversService.approveVehicleProfile(driverId);
  }







  @Patch('approve-vehicle-request/:driverId')
  async rejectVehicleProfile(
    @Param('driverId') driverId: string,
    @Body('rejectionReason') rejectionReason: string,
  ) {
    return this.driversService.rejectVehicleProfile(driverId, rejectionReason);
  }





  @Patch('admin-upload-Documents/:driverId')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @UseInterceptors(FileUploadInterceptor([
    'vehicleTitle',
    'driverLicense',
    'governmentID',
    'taxClearanceCertificate',
    'thirdPartyInsurance',
    'powerOfAttorney',
  ]))
  async uploadDriverDocuments(
    @Param('driverId') driverId: string,
    @Request() req,
  ) {
    // req.files will have all uploaded files
    return this.driversService.uploadDriverDocuments(driverId, req.files);
  }




  @Get('credits/:driverId')
  async getDriverCredits(
    @Param('driverId') driverId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.driversService.getDriverCredits(driverId, Number(page), Number(limit));
  }





  @Post('top-up/:driverId')
  @UseInterceptors(FileUploadInterceptor(['attachment']))
  async topUpCredit(
    @Param('driverId') driverId: string,
    @Body('amount') amount: string,
    @Body('recipientAccount') recipientAccount: string,
    @UploadedFiles() files: { attachment?: Express.Multer.File[] },
  ) {
    const attachment = files?.attachment?.[0];
    return this.driversService.topUpCredit(driverId, +amount, recipientAccount, attachment);
  }


  @Get('penalty/:driverId')
  async getDriverPenalties(
    @Param('driverId') driverId: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.driversService.getDriverPenalties(driverId, Number(page), Number(limit));
  }

  @Post('penalize/:driverId')
  async createPenalty(
    @Param('driverId') driverId: string,
    @Body() body: { 
      type: 'suspension' | 'termination';
      title: string;
      description: string;
      startAt: Date;
      endAt?: Date;
    },
  ) {
    return this.driversService.createPenalty(driverId, body);
  }



  @Get('pending-drivers')
  async getDrivers(
    @Query('status') status?: string,
    @Query('productionYear') productionYear?: string,
    @Query('seatCount') seatCount?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.driversService.getPendingDrivers({
      status,
      productionYear: productionYear ? Number(productionYear) : undefined,
      seatCount: seatCount ? Number(seatCount) : undefined,
      page: Number(page),
      limit: Number(limit),
    });
  }



@Patch('reverse-rejection/:id')
async reverseDriverRejection(@Param('id') driverId: string) {
  return this.driversService.reverseDriverRejection(driverId);
}





@Get('export-pending-drivers')
async exportPendingDrivers(
  @Query('status') status?: string,
  @Query('startDate') startDate?: string,
  @Query('endDate') endDate?: string,
) {
  return this.driversService.exportPendingDriversToCsv({ status, startDate, endDate });
}




@Get('inactive-drivers')
async getInactiveDrivers(
  @Query('status') status?: string, // optional filter for 'deleted' or 'terminated'
  @Query('productionYear') productionYear?: string,
  @Query('seatCount') seatCount?: string,
  @Query('page') page = '1',
  @Query('limit') limit = '10',
) {
  return this.driversService.getInactiveDrivers({
    status,
    productionYear: productionYear ? Number(productionYear) : undefined,
    seatCount: seatCount ? Number(seatCount) : undefined,
    page: Number(page),
    limit: Number(limit),
  });
}




@Get('export-inactive-drivers')
async exportInactiveDrivers(
  @Query('status') status?: 'deleted' | 'terminated',
  @Query('startDate') startDate?: string,
  @Query('endDate') endDate?: string,
) {
  return this.driversService.exportInactiveDriversToCsv({ status, startDate, endDate });
}




@Patch('restore-driver/:driverId')
async restoreDriver(@Param('driverId') driverId: string) {
  return this.driversService.restoreDriver(driverId);
}

  // @Get('send-hi')
  // async sendHi() {
  //   return this.driversService.sendHiToTripService();
  // }


}



