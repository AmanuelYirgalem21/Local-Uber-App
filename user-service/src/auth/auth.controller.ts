import { Controller, Post, Body, Query, UsePipes } from '@nestjs/common';
import {
  phoneNumberSchema,
  verifyCodeSchema,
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
  ) {
      return this.authService.sendUserRequestedCode(body.phoneNumber);

  }

  @Post('verify')
  async verify(
    @Body(new ZodValidationPipe(verifyCodeSchema))
    body: z.infer<typeof verifyCodeSchema>,
  ) {
    return this.authService.verifyCode(body.id, body.code);
  }
}
