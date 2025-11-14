import { Controller, Post, Body, Query, UseGuards, Patch, Request, Param, Get, BadRequestException } from '@nestjs/common';
import {
  phoneNumberSchema,
  verifyCodeSchema,
  activateCodeSchema,
  refreshTokenSchema } from './schemas/auth-schema ';  
import { AuthService } from './auth.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { ApiTags, ApiOperation, ApiBody, ApiResponse } from '@nestjs/swagger';
import { SendOtpDto } from './schemas/auth-schema ';



@ApiTags("Authentication")
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}





  @Post('send-otp')
  @ApiOperation({ summary: 'Send OTP verification code to a phone number' })
  @ApiBody({ type: SendOtpDto, description: 'Phone number to receive OTP' })
  @ApiResponse({ status: 201, description: 'OTP sent successfully', schema: { example: { message: 'Sent through Telegram' } } })
  @ApiResponse({ status: 400, description: 'User must wait before requesting another code' })
  @ApiResponse({ status: 500, description: 'Error sending verification code' })
  async sendOTPCode(
    @Body(new ZodValidationPipe(phoneNumberSchema)) body: z.infer<typeof phoneNumberSchema>,
  ) {
      return this.authService.sendOTPCode(body.phoneNumber);
  }






  
  @Post('refresh-token')
  async refresh(
    @Body(new ZodValidationPipe(refreshTokenSchema))body: z.infer<typeof refreshTokenSchema>,) {
    return this.authService.refreshAccessToken(body.driverId, body.deviceId, body.refreshToken);
  }






  

  @Post('verify-otp')
  async verify(
    @Body(new ZodValidationPipe(verifyCodeSchema)) body: z.infer<typeof verifyCodeSchema>,
  ) {
    return this.authService.verifyOTPCode(body.phoneNumber, body.code, body.deviceId);
  }
  
  
  





  @Get('activation-status')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('rejected', 'approved', 'completed') 
  async activationStatus(
    @Request() request: any) {
    const { id, status, rejectionReason } = request.user;
    return this.authService.activationStatus(id, status, rejectionReason);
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