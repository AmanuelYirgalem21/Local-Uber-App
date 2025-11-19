import { Controller, Post, Body, Query, UseGuards, Get } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { FaresService } from './fares.service';
import { z } from 'zod';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiConsumes, ApiQuery, ApiParam } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';
import { CurrentFareResponseDto } from './responses/fares-response';


@Controller('fares')
export class FaresController {
    constructor(private readonly faresService:FaresService ) {}


    // @UseGuards(JwtAuthGuard, StatusGuard)
    // @Status('active')
    // @Get()
    // async getFares(){
    //     return await this.faresService.getCurrentFare();
    // }


    @Get()
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'Get current active fare (Driver & Rider)',
  description: 'Returns the fare rule currently in effect (regular, night, or holiday).',
})
@ApiSuccessResponse('Current fare retrieved successfully', CurrentFareResponseDto)

@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Account not active')
@ApiErrorResponse(404, 'No fare configuration found')

async getCurrentFare() {
  return this.faresService.getCurrentFare();
}

    
}
