import { CodesService } from './codes.service';
import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiQuery, ApiParam, ApiConsumes } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';
import { AdminActivationCodesResponseDto, AdminExportActivationCodesResponseDto, AdminReactivateCodeResponseDto, AdminVerificationCodesResponseDto, AdminGenerateVerificationCodeResponseDto } from './responses/codes-response';
import { AdminActivationCodesQueryDto, AdminExportActivationCodesQueryDto, AdminReactivateCodeDto, AdminVerificationCodesQueryDto, AdminGenerateVerificationCodeDto } from './schemas/code-profile-schema';
import { adminActivationCodesQuerySchema, adminExportActivationCodesQuerySchema, adminReactivateCodeSchema, adminVerificationCodesQuerySchema, adminGenerateVerificationCodeSchema } from './schemas/code-profile-schema';















@Controller('codes')
export class CodesController {
    constructor(private readonly codesService: CodesService){}

  // @Get('activation')
  // async getActivationCodes(
  //   @Query('status') status?: string,
  //   @Query('page') page = '1',
  //   @Query('limit') limit = '10',
  // ) {
  //   return this.codesService.getActivationCodes({
  //     status,
  //     page: Number(page),
  //     limit: Number(limit),
  //   });
  // }



@Get('activation')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: List activation codes',
  description: 'Retrieve paginated list of driver activation codes. Optional filtering by status.',
})
@ApiQuery({
  name: 'status',
  required: false,
  enum: ['active', 'used', 'expired'],
  description: 'Filter codes by current status',
  example: 'active',
})
@ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, default: 1, example: 1 })
@ApiQuery({ name: 'limit', required: false, type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })

@ApiSuccessResponse('Activation codes fetched successfully', AdminActivationCodesResponseDto)
@ApiErrorResponse(400, 'Invalid query parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')

async getActivationCodes(
  @Query(new ZodValidationPipe(adminActivationCodesQuerySchema))
  query: AdminActivationCodesQueryDto,
) {
  return this.codesService.getActivationCodes(query);
}





// @Get('export-activation-codes')
// async exportActivationCodes(
//   @Query('status') status?: string,
//   @Query('startDate') startDate?: string,
//   @Query('endDate') endDate?: string,
// ) {
//   return this.codesService.exportActivationCodes({ status, startDate, endDate });
// }


@Get('export-activation-codes')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Export activation codes to CSV',
  description: 'Generates and returns a signed URL to download activation codes as CSV based on filters.',
})
@ApiQuery({
  name: 'status',
  required: false,
  enum: ['active', 'used', 'expired'],
  description: 'Filter by code status',
  example: 'active',
})
@ApiQuery({
  name: 'startDate',
  required: false,
  type: String,
  format: 'date-time',
  description: 'Filter codes created on or after this date (ISO 8601)',
  example: '2025-01-01T00:00:00.000Z',
})
@ApiQuery({
  name: 'endDate',
  required: false,
  type: String,
  format: 'date-time',
  description: 'Filter codes created on or before this date (ISO 8601)',
  example: '2025-12-31T23:59:59.999Z',
})

@ApiSuccessResponse('CSV export generated successfully', AdminExportActivationCodesResponseDto)
@ApiErrorResponse(400, 'Invalid date format or filters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')
@ApiErrorResponse(404, 'No activation codes found for the given filters')

async exportActivationCodes(
  @Query(new ZodValidationPipe(adminExportActivationCodesQuerySchema))
  query: AdminExportActivationCodesQueryDto,
) {
  return this.codesService.exportActivationCodes(query);
}



// @Patch('reactivate-code')
// async reactivateCode(@Body('code') code: string) {
//   return this.codesService.reactivateCode(code);
// }


@Patch('reactivate-code')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Reactivate an expired activation code',
  description: 'Changes the status of an expired activation code back to active.',
})
@ApiBody({
  schema: {
    type: 'object',
    required: ['code'],
    properties: {
      code: {
        type: 'string',
        example: 'ACT849201',
        description: 'The activation code to reactivate',
      },
    },
  },
})

@ApiSuccessResponse('Activation code reactivated successfully', AdminReactivateCodeResponseDto)
@ApiErrorResponse(400, 'Code is required / Only expired codes can be reactivated')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')
@ApiErrorResponse(404, 'Activation code not found')

async reactivateCode(
  @Body(new ZodValidationPipe(adminReactivateCodeSchema))
  body: AdminReactivateCodeDto,
) {
  return this.codesService.reactivateCode(body.code);
}



// @Get('verification-codes')
// async getVerificationCodes(
//   @Query('phoneNumber') phoneNumber?: string,
//   @Query('page') page = '1',
//   @Query('limit') limit = '10',
// ) {
//   return this.codesService.getVerificationCodes({
//     phoneNumber,
//     page: Number(page),
//     limit: Number(limit),
//   });
// }


@Get('verification-codes')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: List verification codes',
  description: 'Retrieve paginated list of SMS/phone verification codes with optional phone number filtering.',
})
@ApiQuery({
  name: 'phoneNumber',
  required: false,
  type: String,
  description: 'Filter by phone number (partial match)',
  example: '+251911223344',
})
@ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, default: 1, example: 1 })
@ApiQuery({ name: 'limit', required: false, type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })

@ApiSuccessResponse('Verification codes fetched successfully', AdminVerificationCodesResponseDto)
@ApiErrorResponse(400, 'Invalid query parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')

async getVerificationCodes(
  @Query(new ZodValidationPipe(adminVerificationCodesQuerySchema))
  query: AdminVerificationCodesQueryDto,
) {
  return this.codesService.getVerificationCodes(query);
}



// @Patch('generate-verification-code')
// async generateVerificationCode(@Body('phoneNumber') phoneNumber: string) {
//   return this.codesService.generateVerificationCode(phoneNumber);
// }



@Patch('generate-verification-code')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Generate verification code manually',
  description: 'Generates a new 4-digit verification code for a given phone number. Overwrites any existing active code.',
})
@ApiBody({
  schema: {
    type: 'object',
    required: ['phoneNumber'],
    properties: {
      phoneNumber: {
        type: 'string',
        example: '+251911223344',
        description: 'Phone number in international format',
      },
    },
  },
})

@ApiSuccessResponse('Verification code generated successfully', AdminGenerateVerificationCodeResponseDto)
@ApiErrorResponse(400, 'Invalid phone number')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')

async generateVerificationCode(
  @Body(new ZodValidationPipe(adminGenerateVerificationCodeSchema))
  body: AdminGenerateVerificationCodeDto,
) {
  return this.codesService.generateVerificationCode(body.phoneNumber);
}




}
