import { RatesService } from './rates.service';
import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Post, Query, Param} from '@nestjs/common';
import { MessagePattern } from '@nestjs/microservices';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { EventPattern, Payload } from '@nestjs/microservices';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';

@Controller('rates')
export class RatesController {
    constructor (private readonly ratesService: RatesService){}

 @Get()
  async getRates() {
    return this.ratesService.getRates();
  }


  @Patch(':id')
  async updateRate(@Param('id') id: string, @Body() body: any) {
    return this.ratesService.updateRate(id, body);
  }
}
