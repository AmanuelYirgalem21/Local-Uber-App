import { Controller, Body, Query, UsePipes, Patch, UseGuards, Request, Delete } from '@nestjs/common';
import { UsersService } from './users.service';
import { agreementSchema, updateProfileSchema } from './schemas/driver-profile-schema';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { AuthGuard } from 'src/common/guards/auth.guard'
import { z } from 'zod';


@Controller('users')
export class UsersController {
  constructor(private readonly userService: UsersService) {}

  @UseGuards(AuthGuard)
  @Patch('agreement')
  async agree(
    @Request() request, 
    @Body(new ZodValidationPipe(agreementSchema)) body: z.infer<typeof agreementSchema>  ){
    
    return this.userService.agreeTerms(request.driverId, body.agreed, body.marketingEmail);

  }


@Delete('cancel')
async cancelRegistration(@Request() request,) {
    const driverId = request.driverId;
    return this.userService.cancelRegistration(driverId);
  }

  
  @Patch('profile')
  async updateProfile(
    @Request() request,
    @Body(new ZodValidationPipe(updateProfileSchema)) body: z.infer<typeof updateProfileSchema>,
  ) {
    const driverId = request.id; 
    return this.userService.updateProfile(driverId, body);
  }
request



    
}
