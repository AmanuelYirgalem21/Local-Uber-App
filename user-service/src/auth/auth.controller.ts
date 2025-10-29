import { Controller, Post, Body, Query, UseGuards, Patch, Request, Param } from '@nestjs/common';
import {
  phoneNumberSchema,
  verifyCodeSchema,
  sourceQuerySchema,
  refreshTokenSchema } from './schemas/auth-schema ';  
import { AuthService } from './auth.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('send-code')
  async sendCode(
    @Body(new ZodValidationPipe(phoneNumberSchema)) body: z.infer<typeof phoneNumberSchema>,
    @Query('source', new ZodValidationPipe(sourceQuerySchema)) query: z.infer<typeof sourceQuerySchema>,
  ) {
    if (query === 'driver') {
      return this.authService.sendUserRequestedCode(body.phoneNumber);
    } else {
      return this.authService.sendUserRequestedCode(body.phoneNumber);
    }

  }


  
  @Post('refresh')
  async refresh(
    @Body(new ZodValidationPipe(refreshTokenSchema))body: z.infer<typeof refreshTokenSchema>,) {
    return this.authService.refreshAccessToken(body.driverId, body.deviceId, body.refreshToken);
  }


  

  @Post('verify-code')
  async verify(
    @Body(new ZodValidationPipe(verifyCodeSchema)) body: z.infer<typeof verifyCodeSchema>,
  ) {
    return this.authService.verifyCode(body.phoneNumber, body.code, body.deviceId);
  }
  
  
  
  
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('rejected', 'approved') 
  @Patch('activation-status')
  async activationStatus(@Request() request: any) {
    const { id, status, rejectionReason } = request.user;
    return this.authService.activationStatus(id, status, rejectionReason);
  }
  
  
  
  
  
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('rejected', 'approved') 
  @Patch('activation-status/:id')
  async generateActivationCode(@Param('id') driverId: string) {
    return this.authService.generateActivationCode(driverId)
  }
  
  
  
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('approved') 
  @Patch('activate')
  async activate(
    @Request() request: any, 
    @Body('code') code: string) {
      const { id } = request.user;
      return this.authService.activate(id, code);
}




}