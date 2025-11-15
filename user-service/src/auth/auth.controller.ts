import { Controller, Post, Body, Query, UseGuards, Patch, Request, Param, Get, BadRequestException } from '@nestjs/common';
import {
  phoneNumberSchema,
  verifyOtpSchema,
  activateCodeSchema,
  refreshTokenSchema } from './schemas/auth-schema ';  
import { AuthService } from './auth.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { SendOtpDto, RefreshTokenDto, VerifyOtpDto } from './schemas/auth-schema ';
import { RefreshTokenDataDto, VerifyOtpDataDto } from './responses/auth-response';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';



@ApiTags("Authentication")
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}




  @Post('send-otp')
  @ApiOperation({ summary: 'Send OTP verification code' })
  @ApiBody({ type: SendOtpDto })
  @ApiSuccessResponse("Sent through Telegram")  
  @ApiErrorResponse(400, "Please wait 60 seconds before requesting another code")
  @ApiErrorResponse(500, "Error sending verification code. Please try again.")
  async sendOTPCode(
    @Body(new ZodValidationPipe(phoneNumberSchema)) 
    body: z.infer<typeof phoneNumberSchema>,
  ) {
    return this.authService.sendOTPCode(body.phoneNumber);
  }







  
  @Post('refresh-access-token')
  @ApiOperation({ summary: 'Refresh access token using a refresh token' })
  @ApiBody({ type: RefreshTokenDto })
  @ApiSuccessResponse('Access token refreshed successfully', RefreshTokenDataDto)
  @ApiErrorResponse(400, 'Invalid request')
  @ApiErrorResponse(401, 'Unauthorized / Invalid refresh token')
  @ApiErrorResponse(403, 'Forbidden / Device not allowed')
  @ApiErrorResponse(404, 'Refresh token not found')  
  async refreshAccessToken(
    @Body(new ZodValidationPipe(refreshTokenSchema))body: z.infer<typeof refreshTokenSchema>,) {
      return this.authService.refreshAccessToken(body.refreshToken, body.deviceId);
  }




  
  @Post('verify-otp')
  @ApiOperation({ summary: 'Verify phone number with OTP and login/register driver' })
  @ApiBody({ type: VerifyOtpDto }) 
  @ApiSuccessResponse('Phone verified successfully.', VerifyOtpDataDto)
  @ApiErrorResponse(400, 'Invalid request body')
  @ApiErrorResponse(401, 'Invalid verification code')
  @ApiErrorResponse(404, 'No valid verification code found for this number')
  async verifyOTPCode(
    @Body(new ZodValidationPipe(verifyOtpSchema)) body:  z.infer<typeof verifyOtpSchema>,
  ) {
    return this.authService.verifyOTPCode(
      body.phoneNumber,
      body.code,
      body.deviceId,
    );
  }






  



  
  
  // @Patch('send-activation/:id')
  // async generateActivationCode(@Param('id') driverId: string) {
  //   return this.authService.generateActivationCode(driverId)
  // }
  



@Patch('approve-driver/:driverId')
  async approveDriver(@Param('driverId') driverId: string) {
  return this.authService.approveDriverAndSendCode(driverId);
}
  


@Patch('reject-driver/:id')
async rejectDriverRequest(
  @Param('id') driverId: string,
  @Body('rejectionReason') rejectionReason: string,
) {
  return this.authService.rejectDriverRequest(driverId, rejectionReason);
}



  

  @Patch('activate')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('approved') 
  async activate(
    @Request() request: any, 
    @Body(new ZodValidationPipe(activateCodeSchema)) body: z.infer<typeof activateCodeSchema>
  ) {
    return this.authService.activate(request.user, body.code);
  }





  @Post('admin/login')
  async adminLogin(@Body() body) {
    return this.authService.adminLogin(body.email, body.password, body.deviceId);
  }






  @Post('admin/forgot-password')
  async adminForgotPassword(@Body() body) {
    return this.authService.adminForgotPassword(body.email);
  }





  @Post('admin/reset-password')
  async adminResetPassword(
    @Body()
    body: { token: string; newPassword: string; confirmPassword: string },
  ) {
    
    if (body.newPassword !== body.confirmPassword)
      throw new BadRequestException('Passwords do not match.');
    return this.authService.adminResetPassword(body.token, body.newPassword);
  }
















}