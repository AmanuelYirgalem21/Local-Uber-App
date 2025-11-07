import { CodesService } from './codes.service';
import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';

@Controller('codes')
export class CodesController {
    constructor(private readonly codesService: CodesService){}

  @Get('activation')
  async getActivationCodes(
    @Query('status') status?: string,
    @Query('page') page = '1',
    @Query('limit') limit = '10',
  ) {
    return this.codesService.getActivationCodes({
      status,
      page: Number(page),
      limit: Number(limit),
    });
  }


@Get('export-activation-codes')
async exportActivationCodes(
  @Query('status') status?: string,
  @Query('startDate') startDate?: string,
  @Query('endDate') endDate?: string,
) {
  return this.codesService.exportActivationCodes({ status, startDate, endDate });
}



@Patch('reactivate-code')
async reactivateCode(@Body('code') code: string) {
  return this.codesService.reactivateCode(code);
}



@Get('verification-codes')
async getVerificationCodes(
  @Query('phoneNumber') phoneNumber?: string,
  @Query('page') page = '1',
  @Query('limit') limit = '10',
) {
  return this.codesService.getVerificationCodes({
    phoneNumber,
    page: Number(page),
    limit: Number(limit),
  });
}



@Patch('generate-verification-code')
async generateVerificationCode(@Body('phoneNumber') phoneNumber: string) {
  return this.codesService.generateVerificationCode(phoneNumber);
}




}
