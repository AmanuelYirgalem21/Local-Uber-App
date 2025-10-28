import { Controller, Body, Patch, UseGuards, Request, Delete } from '@nestjs/common';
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

  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('initialized')
  @Patch('agreement')
  async agree(
    @Request() request,
    @Body(new ZodValidationPipe(agreementSchema)) body: z.infer<typeof agreementSchema>,
  ) {
    const driverId = request.user.id;
    return this.userService.agreeTerms(driverId, body.agreed, body.marketingEmail);
  }

  @UseGuards(JwtAuthGuard)
  @Status('initialized') 
  @Delete('cancel')
  async cancelRegistration(@Request() request) {
    const driverId = request.user.id;
    return this.userService.cancelRegistration(driverId);
  }

  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('agreed', 'completed') 
  @Patch('profile')
  async updateProfile(
    @Request() request,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: z.infer<typeof updateProfileSchema>,
  ) {
    const driverId = request.user.id;
    return this.userService.updateProfile(driverId, body);
  }
}
