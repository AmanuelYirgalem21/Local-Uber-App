import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { DriversService } from './drivers.service';
import { agreementSchema, updateProfileSchema, toggleStateSchema, activateCodeSchema, passengerPhoneNumberSchema, submitFeedbackSchema, 
  requestProfileUpdateSchema, onlineDriversAdminQuerySchema, driverAdminQuerySchema, exportDriversQuerySchema, driverIdParamSchema, rejectVehicleRequestSchema, 
  rejectProfileRequestSchema, driverCreditsQuerySchema, topUpCreditSchema, driverPenaltiesQuerySchema, 
  createPenaltySchema, pendingDriversQuerySchema, exportPendingDriversQuerySchema, inactiveDriversQuerySchema, exportInactiveDriversQuerySchema

 } from './schemas/driver-profile-schema';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiConsumes, ApiQuery, ApiParam } from '@nestjs/swagger';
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
  OnlineDriversAdminResponseDataDto,
  GetDriversAdminResponseDto,
  ExportDriversResponseDto,
  DriverAdminDetailResponseDto,
  DriverProfilePendingResponseDto,
  DriverVehiclePendingResponseDto,
  ApproveProfileResponseDto,
  RejectProfileResponseDto,
  ApproveVehicleResponseDto, RejectVehicleResponseDto,  UploadDriverDocumentsResponseDto,GetDriverCreditsResponseDto, TopUpCreditResponseDto, GetDriverPenaltiesResponseDto,
  CreatePenaltyResponseDto, PendingDriversResponseDto, ReverseRejectionResponseDto, ExportPendingDriversResponseDto, 
  InactiveDriversResponseDto, ExportInactiveDriversResponseDto, RestoreDriverResponseDto
 } from './responses/drivers-response';
import { AgreementDto, UpdateProfileDto, ActivateCodeDto, PassengerPhoneNumberDto, toggleStateSchemaDto, SubmitFeedbackDto, RequestProfileUpdateDto, OnlineDriversAdminQueryDto,
  GetDriversAdminQueryDto, ExportDriversQueryDto, RejectProfileRequestDto, RejectVehicleRequestDto, DriverCreditsQueryDto, TopUpCreditDto, DriverPenaltiesQueryDto, CreatePenaltyDto, 
  PendingDriversQueryDto, ExportPendingDriversQueryDto, ExportInactiveDriversQueryDto

 } from './schemas/driver-profile-schema';



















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




// @Get('drivers-admin')
// async getDriversAdmin(
//   @Query('name') name?: string,
//   @Query('phoneNumber') phoneNumber?: string,
//   @Query('status') status?: string,
//   @Query('minBalance') minBalance?: number,
//   @Query('maxBalance') maxBalance?: number,
//   @Query('updateRequest') updateRequest?: boolean,
//   @Query('sortByEarnings') sortByEarnings?: 'asc' | 'desc',
//   @Query('page') page?: number,
//   @Query('limit') limit?: number,
// ) {
//   return this.driversService.getActiveDrivers({
//     name,
//     phoneNumber,
//     status,
//     minBalance,
//     maxBalance,
//     updateRequest,
//     sortByEarnings,
//     page,
//     limit,
//   });
// }



@Get('drivers-admin')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get drivers list for Admin dashboard with advanced filters & pagination',
})
@ApiQuery({ name: 'name', required: false, type: String, example: 'Abebe' })
@ApiQuery({ name: 'phoneNumber', required: false, type: String, example: '+251911' })
@ApiQuery({ name: 'status', required: false, type: String, example: 'active' })
@ApiQuery({ name: 'minBalance', required: false, type: Number, example: 5000 })
@ApiQuery({ name: 'maxBalance', required: false, type: Number, example: 100000 })
@ApiQuery({ name: 'updateRequest', required: false, type: Boolean, example: true })
@ApiQuery({
  name: 'sortByEarnings',
  required: false,
  enum: ['asc', 'desc'],
  example: 'desc',
})
@ApiQuery({ name: 'page', required: false, type: Number, example: 1, minimum: 1 })
@ApiQuery({ name: 'limit', required: false, type: Number, example: 10, minimum: 1, maximum: 100 })

@ApiSuccessResponse('Drivers fetched successfully', GetDriversAdminResponseDto)

@ApiErrorResponse(400, 'Invalid query parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')

async getDriversAdmin(
  @Query(new ZodValidationPipe(driverAdminQuerySchema))
  query: GetDriversAdminQueryDto,
) {
  const result = await this.driversService.getActiveDrivers(query);

  return {
    ...result,
    page: query.page ?? 1,
    limit: query.limit ?? 10,
    totalPages: Math.ceil(result.total / (query.limit ?? 10)),
  };
}











// @Get('export-active-drivers')
// async exportDrivers(
//   @Query('startDate') startDate?: string,
//   @Query('endDate') endDate?: string,
// ) {
//   return this.driversService.exportActiveDriversToCsv({ startDate, endDate });
// }




@Get('export-active-drivers')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Export active drivers report as CSV (Admin only)',
  description: 'Generates a CSV file of all drivers registered between startDate and endDate (inclusive) and uploads it to S3. Returns a temporary download URL.',
})
@ApiQuery({
  name: 'startDate',
  type: String,
  required: true,
  example: '2025-01-01',
  description: 'YYYY-MM-DD',
})
@ApiQuery({
  name: 'endDate',
  type: String,
  required: true,
  example: '2025-11-18',
  description: 'YYYY-MM-DD',
})

@ApiSuccessResponse('CSV generated and uploaded successfully', ExportDriversResponseDto)
@ApiErrorResponse(400, 'Invalid date format. Use YYYY-MM-DD')
@ApiErrorResponse(400, 'startDate must be before or equal to endDate')
@ApiErrorResponse(400, 'No driver records found for the given date range')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(500, 'Failed to generate CSV')

async exportDrivers(
  @Query(new ZodValidationPipe(exportDriversQuerySchema))
  query: ExportDriversQueryDto,
) {
  return this.driversService.exportActiveDriversToCsv(query);
}

//////////////////////--------------







  // @Get('admin/:driverId')
  // async getDriverDetails(@Param('driverId') driverId: string) {
  //   return this.driversService.getDriverDetails(driverId);
  // }


  @Get('admin/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get full driver details for Admin (including pending updates & documents)',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
  description: 'Driver ID with drv_ prefix',
})

@ApiSuccessResponse('Driver details fetched successfully', DriverAdminDetailResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Driver not found')

async getDriverDetails(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
) {
  return this.driversService.getDriverDetails(params.driverId);
}




  // @Get('profile-pending/:driverId')
  // async getDriverProfilePending(@Param('driverId') driverId: string) {
  //   const result = await this.driversService.getDriverProfilePending(driverId);
  //   if (!result) throw new NotFoundException('No pending driver profile update found.');
  //   return result;
  // }



  @Get('profile-pending/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get pending driver profile update request (Admin only)',
  description: 'Returns current vs requested profile changes for a driver. Returns 404 if no pending request.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
  description: 'Driver ID with drv_ prefix',
})

@ApiSuccessResponse('Pending profile update found', DriverProfilePendingResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'No pending driver profile update found.')

async getDriverProfilePending(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
) {
  const result = await this.driversService.getDriverProfilePending(params.driverId);
  if (!result) {
    throw new NotFoundException('No pending driver profile update found.');
  }
  return result;
}









  //   @Get('vehicle-pending/:driverId')
  // async getVehicleProfilePending(@Param('driverId') driverId: string) {
  //   const result = await this.driversService.getVehicleProfilePending(driverId);
  //   if (!result) throw new NotFoundException('No pending vehicle update found.');
  //   return result;
  // }




  @Get('vehicle-pending/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get pending vehicle update request (Admin only)',
  description: 'Shows current vs requested vehicle changes for a driver. Returns 404 if no pending request exists.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
  description: 'Driver ID with drv_ prefix',
})

@ApiSuccessResponse('Pending vehicle update found', DriverVehiclePendingResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'No pending vehicle update found.')

async getVehicleProfilePending(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
) {
  const result = await this.driversService.getVehicleProfilePending(params.driverId);
  if (!result) {
    throw new NotFoundException('No pending vehicle update found.');
  }
  return result;
}





  // @Patch('approve-profile-request/:driverId')
  // async approveDriverProfile(@Param('driverId') driverId: string) {
  //   return this.driversService.approveDriverProfile(driverId);
  // }



  @Patch('approve-profile-request/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Approve pending driver profile update (Admin only)',
  description: 'Applies the pending profile changes to the driver and removes the pending request.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
  description: 'Driver ID with drv_ prefix',
})

@ApiSuccessResponse('Driver profile update approved successfully', ApproveProfileResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'No pending driver profile found.')

async approveDriverProfile(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
) {
  return this.driversService.approveDriverProfile(params.driverId);
}







  // @Patch('reject-profile-request/:driverId')
  // async rejectDriverProfile(
  //   @Param('driverId') driverId: string,
  //   @Body('rejectionReason') rejectionReason: string,
  // ) {
  //   return this.driversService.rejectDriverProfile(driverId, rejectionReason);
  // }



  @Patch('reject-profile-request/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Reject pending driver profile update (Admin only)',
  description: 'Rejects the pending profile changes and stores the rejection reason.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiBody({ type: RejectProfileRequestDto })

@ApiSuccessResponse('Driver profile update rejected', RejectProfileResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(400, 'Rejection reason must be at least 10 characters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'No pending driver profile found.')

async rejectDriverProfile(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
  @Body(new ZodValidationPipe(rejectProfileRequestSchema))
  body: RejectProfileRequestDto,
) {
  return this.driversService.rejectDriverProfile(params.driverId, body.rejectionReason);
}







  // @Patch('approve-vehicle-request/:driverId')
  // async approveVehicleProfile(@Param('driverId') driverId: string) {
  //   return this.driversService.approveVehicleProfile(driverId);
  // }



  @Patch('approve-vehicle-request/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Approve pending vehicle update request (Admin only)',
  description: 'Applies the pending vehicle changes (creates or updates VehicleInfo) and removes the pending request.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
  description: 'Driver ID with drv_ prefix',
})

@ApiSuccessResponse('Vehicle info update approved successfully', ApproveVehicleResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'No pending vehicle update found.')

async approveVehicleProfile(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
) {
  return this.driversService.approveVehicleProfile(params.driverId);
}







  // @Patch('approve-vehicle-request/:driverId')
  // async rejectVehicleProfile(
  //   @Param('driverId') driverId: string,
  //   @Body('rejectionReason') rejectionReason: string,
  // ) {
  //   return this.driversService.rejectVehicleProfile(driverId, rejectionReason);
  // }



  @Patch('reject-vehicle-request/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Reject pending vehicle update request (Admin only)',
  description: 'Rejects the pending vehicle changes and stores the rejection reason on the current vehicle record.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiBody({ type: RejectVehicleRequestDto })

@ApiSuccessResponse('Vehicle update rejected', RejectVehicleResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(400, 'Rejection reason must be at least 10 characters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'No pending vehicle update found.')

async rejectVehicleProfile(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
  @Body(new ZodValidationPipe(rejectVehicleRequestSchema))
  body: RejectVehicleRequestDto,
) {
  return this.driversService.rejectVehicleProfile(params.driverId, body.rejectionReason);
}




  // @Patch('admin-upload-Documents/:driverId')
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @UseInterceptors(FileUploadInterceptor([
  //   'vehicleTitle',
  //   'driverLicense',
  //   'governmentID',
  //   'taxClearanceCertificate',
  //   'thirdPartyInsurance',
  //   'powerOfAttorney',
  // ]))
  // async uploadDriverDocuments(
  //   @Param('driverId') driverId: string,
  //   @Request() req,
  // ) {
  //   // req.files will have all uploaded files
  //   return this.driversService.uploadDriverDocuments(driverId, req.files);
  // }



@Patch('admin-upload-documents/:driverId')
@UseGuards(JwtAuthGuard, StatusGuard)
@UseInterceptors(
  FileUploadInterceptor([
    'vehicleTitle',
    'driverLicense',
    'governmentID',
    'taxClearanceCertificate',
    'thirdPartyInsurance',
    'powerOfAttorney',
  ]),
)
@ApiOperation({
  summary: 'Admin: Upload/Re-upload driver documents (partial or full)',
  description: 'Allows admin to upload any combination of driver documents.',
})
@ApiParam({ name: 'driverId', type: String })
@ApiConsumes('multipart/form-data')
@ApiBody({
  required: false,
  schema: {
    type: 'object',
    properties: {
      vehicleTitle: { type: 'string', format: 'binary' },
      driverLicense: { type: 'string', format: 'binary' },
      governmentID: { type: 'string', format: 'binary' },
      taxClearanceCertificate: { type: 'string', format: 'binary' },
      thirdPartyInsurance: { type: 'string', format: 'binary' },
      powerOfAttorney: { type: 'string', format: 'binary' },
    },
  },
})
@ApiSuccessResponse('Driver documents uploaded successfully', UploadDriverDocumentsResponseDto)
@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(400, 'No files were uploaded')
@ApiErrorResponse(400, 'File too large / Invalid file type')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Driver not found')
async uploadDriverDocuments(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
  @UploadedFiles()
  files: {
    vehicleTitle?: Express.Multer.File[];
    driverLicense?: Express.Multer.File[];
    governmentID?: Express.Multer.File[];
    taxClearanceCertificate?: Express.Multer.File[];
    thirdPartyInsurance?: Express.Multer.File[];
    powerOfAttorney?: Express.Multer.File[];
  },
) {
  return this.driversService.uploadDriverDocuments(params.driverId, files);
}





  // @Get('credits/:driverId')
  // async getDriverCredits(
  //   @Param('driverId') driverId: string,
  //   @Query('page') page = '1',
  //   @Query('limit') limit = '10',
  // ) {
  //   return this.driversService.getDriverCredits(driverId, Number(page), Number(limit));
  // }



  @Get('credits/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get driver credit deposit history (Admin only)',
  description: 'Returns paginated list of all credit deposits made by a driver.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiQuery({ name: 'page', type: Number, required: false, example: 1, minimum: 1 })
@ApiQuery({ name: 'limit', type: Number, required: false, example: 10, minimum: 1, maximum: 100 })

@ApiSuccessResponse('Driver credit history fetched successfully', GetDriverCreditsResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(400, 'Invalid pagination parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Driver not found')

async getDriverCredits(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
  @Query(new ZodValidationPipe(driverCreditsQuerySchema))
  query: DriverCreditsQueryDto,
) {
  return this.driversService.getDriverCredits(params.driverId, query.page, query.limit);
}





  // @Post('top-up/:driverId')
  // @UseInterceptors(FileUploadInterceptor(['attachment']))
  // async topUpCredit(
  //   @Param('driverId') driverId: string,
  //   @Body('amount') amount: string,
  //   @Body('recipientAccount') recipientAccount: string,
  //   @UploadedFiles() files: { attachment?: Express.Multer.File[] },
  // ) {
  //   const attachment = files?.attachment?.[0];
  //   return this.driversService.topUpCredit(driverId, +amount, recipientAccount, attachment);
  // }


  @Post('top-up/:driverId')
@UseGuards(JwtAuthGuard)
@UseInterceptors(FileUploadInterceptor(['attachment']))
@ApiOperation({
  summary: 'Admin: Manually top-up driver credit balance',
  description: 'Adds credit to a driver’s balance with optional deposit slip attachment.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiConsumes('multipart/form-data')
@ApiBody({
  description: 'Top-up amount and optional deposit slip',
  type: 'multipart/form-data',
  schema: {
    type: 'object',
    properties: {
      amount: { type: 'string', example: '25000' },
      recipientAccount: { type: 'string', example: '6037998877665544' },
      attachment: {
        type: 'string',
        format: 'binary',
        description: 'Optional deposit slip (image/PDF)',
      },
    },
    required: ['amount', 'recipientAccount'],
  },
})

@ApiSuccessResponse('Credit top-up successful', TopUpCreditResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(400, 'Amount must be positive')
@ApiErrorResponse(400, 'Invalid bank account number')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Driver not found')

async topUpCredit(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },

  @Body(new ZodValidationPipe(topUpCreditSchema))
  body: TopUpCreditDto,

  @UploadedFiles()
  files: { attachment?: Express.Multer.File[] },
) {
  const attachment = files?.attachment?.[0];
  return this.driversService.topUpCredit(
    params.driverId,
    body.amount,
    body.recipientAccount,
    attachment,
  );
}









  // @Get('penalty/:driverId')
  // async getDriverPenalties(
  //   @Param('driverId') driverId: string,
  //   @Query('page') page = '1',
  //   @Query('limit') limit = '10',
  // ) {
  //   return this.driversService.getDriverPenalties(driverId, Number(page), Number(limit));
  // }






  @Get('penalty/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get driver penalty & suspension history (Admin only)',
  description: 'Returns all active and past penalties for a driver with pagination.',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiQuery({ name: 'page', type: Number, required: false, example: 1, minimum: 1 })
@ApiQuery({ name: 'limit', type: Number, required: false, example: 10, minimum: 1, maximum: 100 })

@ApiSuccessResponse('Driver penalties fetched successfully', GetDriverPenaltiesResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(400, 'Invalid pagination parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Driver not found')

async getDriverPenalties(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },

  @Query(new ZodValidationPipe(driverPenaltiesQuerySchema))
  query: DriverPenaltiesQueryDto,
) {
  return this.driversService.getDriverPenalties(params.driverId, query.page, query.limit);
}








  // @Post('penalize/:driverId')
  // async createPenalty(
  //   @Param('driverId') driverId: string,
  //   @Body() body: { 
  //     type: 'suspension' | 'termination';
  //     title: string;
  //     description: string;
  //     startAt: Date;
  //     endAt?: Date;
  //   },
  // ) {
  //   return this.driversService.createPenalty(driverId, body);
  // }



  //////////////////



// @Post('penalize/:driverId')
// @UseGuards(JwtAuthGuard)
// @ApiOperation({
//   summary: 'Penalize driver: Suspend or Terminate (Admin only)',
//   description: 'Creates a suspension (temporary) or termination (permanent) penalty.',
// })
// @ApiParam({
//   name: 'driverId',
//   type: String,
//   example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
// })
// @ApiBody({ type: CreatePenaltyDto })

// @ApiSuccessResponse('Driver penalized successfully', CreatePenaltyResponseDto)

// @ApiErrorResponse(400, 'Invalid driver ID format')
// @ApiErrorResponse(400, 'Suspension must include an end date')
// @ApiErrorResponse(400, 'Start date cannot be in the past')
// @ApiErrorResponse(401, 'Unauthorized')
// @ApiErrorResponse(403, 'Forbidden - Admin only')
// @ApiErrorResponse(404, 'Driver not found')

// async createPenalty(
//   @Param(new ZodValidationPipe(driverIdParamSchema))
//   params: { driverId: string },

//   @Body(new ZodValidationPipe(createPenaltySchema))
//   body: CreatePenaltyDto,
// ) {
//   const safeBody = {
//   ...body,
//   endAt: body.endAt ?? undefined, // convert null -> undefined
// };
//   return this.driversService.createPenalty(params.driverId, safeBody);
// }


//////////////////////////////////




  // @Get('pending-drivers')
  // async getDrivers(
  //   @Query('status') status?: string,
  //   @Query('productionYear') productionYear?: string,
  //   @Query('seatCount') seatCount?: string,
  //   @Query('page') page = '1',
  //   @Query('limit') limit = '10',
  // ) {
  //   return this.driversService.getPendingDrivers({
  //     status,
  //     productionYear: productionYear ? Number(productionYear) : undefined,
  //     seatCount: seatCount ? Number(seatCount) : undefined,
  //     page: Number(page),
  //     limit: Number(limit),
  //   });
  // }


  @Get('pending-drivers')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get list of drivers by registration status (Admin only)',
  description:
    'Used for reviewing new driver registrations. Supports filtering by status, vehicle year, and seat count.',
})
@ApiQuery({
  name: 'status',
  required: false,
  enum: ['initialized', 'agreed', 'completed', 'rejected'],
  example: 'initialized',
})
@ApiQuery({ name: 'productionYear', required: false, type: Number, example: 2022 })
@ApiQuery({ name: 'seatCount', required: false, type: Number, example: 4 })
@ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
@ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })

@ApiSuccessResponse('Pending drivers fetched successfully', PendingDriversResponseDto)

@ApiErrorResponse(400, 'Invalid query parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')

async getPendingDrivers(
  @Query(new ZodValidationPipe(pendingDriversQuerySchema))
  query: PendingDriversQueryDto,
) {
  return this.driversService.getPendingDrivers(query);
}




// @Patch('reverse-rejection/:id')
// async reverseDriverRejection(@Param('id') driverId: string) {
//   return this.driversService.reverseDriverRejection(driverId);
// }





@Patch('reverse-rejection/:id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Reverse a rejected driver (Admin only)',
  description: 'Changes a rejected driver status back to "completed" and clears rejection reason.',
})
@ApiParam({
  name: 'id',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
  description: 'Driver ID (same as :driverId elsewhere)',
})

@ApiSuccessResponse('Driver rejection has been reversed', ReverseRejectionResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Driver not found or not in rejected status')

async reverseDriverRejection(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { id: string },
) {
  return this.driversService.reverseDriverRejection(params.id);
}





// @Get('export-pending-drivers')
// async exportPendingDrivers(
//   @Query('status') status?: string,
//   @Query('startDate') startDate?: string,
//   @Query('endDate') endDate?: string,
// ) {
//   return this.driversService.exportPendingDriversToCsv({ status, startDate, endDate });
// }




@Get('export-pending-drivers')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Export pending/onboarding drivers report as CSV (Admin only)',
  description: 'Generates a CSV of drivers filtered by status and registration date range.',
})
@ApiQuery({
  name: 'status',
  required: false,
  enum: ['initialized', 'agreed', 'completed', 'rejected'],
})
@ApiQuery({ name: 'startDate', required: false, type: String, example: '2025-01-01' })
@ApiQuery({ name: 'endDate', required: false, type: String, example: '2025-12-31' })

@ApiSuccessResponse('CSV export generated successfully', ExportPendingDriversResponseDto)

@ApiErrorResponse(400, 'Invalid date format. Use YYYY-MM-DD')
@ApiErrorResponse(400, 'startDate cannot be after endDate')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'No driver records found for the given filters')

async exportPendingDrivers(
  @Query(new ZodValidationPipe(exportPendingDriversQuerySchema))
  query: ExportPendingDriversQueryDto,
) {
  return this.driversService.exportPendingDriversToCsv(query);
}




// @Get('inactive-drivers')
// async getInactiveDrivers(
//   @Query('status') status?: string, // optional filter for 'deleted' or 'terminated'
//   @Query('productionYear') productionYear?: string,
//   @Query('seatCount') seatCount?: string,
//   @Query('page') page = '1',
//   @Query('limit') limit = '10',
// ) {
//   return this.driversService.getInactiveDrivers({
//     status,
//     productionYear: productionYear ? Number(productionYear) : undefined,
//     seatCount: seatCount ? Number(seatCount) : undefined,
//     page: Number(page),
//     limit: Number(limit),
//   });
// }




@Get('inactive-drivers')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get list of deleted/terminated drivers (Admin only)',
  description: 'Used for audit, recovery, or analytics on deactivated drivers.',
})
@ApiQuery({
  name: 'status',
  required: false,
  enum: ['deleted', 'terminated'],
  example: 'terminated',
})
@ApiQuery({ name: 'productionYear', required: false, type: Number, example: 2021 })
@ApiQuery({ name: 'seatCount', required: false, type: Number, example: 4 })
@ApiQuery({ name: 'page', required: false, type: Number, example: 1 })
@ApiQuery({ name: 'limit', required: false, type: Number, example: 10 })

@ApiSuccessResponse('Inactive drivers fetched successfully', InactiveDriversResponseDto)

@ApiErrorResponse(400, 'Invalid query parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')

async getInactiveDrivers(
  @Query(new ZodValidationPipe(inactiveDriversQuerySchema))
  query: ExportInactiveDriversQueryDto,
) {
  return this.driversService.getInactiveDrivers(query);
}




// @Get('export-inactive-drivers')
// async exportInactiveDrivers(
//   @Query('status') status?: 'deleted' | 'terminated',
//   @Query('startDate') startDate?: string,
//   @Query('endDate') endDate?: string,
// ) {
//   return this.driversService.exportInactiveDriversToCsv({ status, startDate, endDate });
// }




@Get('export-inactive-drivers')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Export deleted/terminated drivers report as CSV (Admin only)',
  description: 'Generates a CSV of deactivated drivers filtered by status and deactivation date range.',
})
@ApiQuery({
  name: 'status',
  required: false,
  enum: ['deleted', 'terminated'],
  example: 'terminated',
})
@ApiQuery({ name: 'startDate', required: false, type: String, example: '2025-01-01' })
@ApiQuery({ name: 'endDate', required: false, type: String, example: '2025-12-31' })

@ApiSuccessResponse('Inactive drivers CSV generated', ExportInactiveDriversResponseDto)

@ApiErrorResponse(400, 'Invalid date format. Use YYYY-MM-DD')
@ApiErrorResponse(400, 'startDate cannot be after endDate')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'No inactive driver records found')

async exportInactiveDrivers(
  @Query(new ZodValidationPipe(exportInactiveDriversQuerySchema))
  query: ExportInactiveDriversQueryDto,
) {
  return this.driversService.exportInactiveDriversToCsv(query);
}




// @Patch('restore-driver/:driverId')
// async restoreDriver(@Param('driverId') driverId: string) {
//   return this.driversService.restoreDriver(driverId);
// }

@Patch('restore-driver/:driverId')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Restore a deleted/terminated driver (Admin only)',
  description: 'Reactivates a previously deactivated driver and sets status to "active".',
})
@ApiParam({
  name: 'driverId',
  type: String,
  example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6',
  description: 'Driver ID with drv_ prefix',
})

@ApiSuccessResponse('Driver restored successfully', RestoreDriverResponseDto)

@ApiErrorResponse(400, 'Invalid driver ID format')
@ApiErrorResponse(400, 'Driver is not inactive and cannot be restored')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Driver not found')

async restoreDriver(
  @Param(new ZodValidationPipe(driverIdParamSchema))
  params: { driverId: string },
) {
  return this.driversService.restoreDriver(params.driverId);
}
























  // @Get('send-hi')
  // async sendHi() {
  //   return this.driversService.sendHiToTripService();
  // }


}



