import { Controller, Post, Body, Query, UsePipes } from '@nestjs/common';
import {
  phoneNumberSchema,
  verifyCodeSchema,
  sourceQuerySchema,
  refreshTokenSchema
} from './schemas/code-verification-schema ';
import { AuthService } from './auth.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';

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
}