import { Controller, Post, Body, Query, UsePipes } from '@nestjs/common';
import {
  phoneNumberSchema,
  sourceQuerySchema,
  verifyCodeSchema,
} from './schemas/code-verification-schema ';
import { AuthService } from './auth.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Post('create-code')
  async createCode(
    @Body(new ZodValidationPipe(phoneNumberSchema)) body: z.infer<typeof phoneNumberSchema>,
    @Query('source', new ZodValidationPipe(sourceQuerySchema)) query: z.infer<typeof sourceQuerySchema>,
  ) {
    if (query === 'driver') {
      return this.authService.generateUserRequestedCode(body.phoneNumber);
    } else {
      return this.authService.generateAdminRequestedCode(body.phoneNumber);
    }
  }

  @Post('verify')
  async verify(
    @Body(new ZodValidationPipe(verifyCodeSchema))
    body: z.infer<typeof verifyCodeSchema>,
  ) {
    return this.authService.verifyCode(body.id, body.code);
  }
}
