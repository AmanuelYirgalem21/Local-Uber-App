import { Controller, Post, Body, Query, UseGuards, Get } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { FaresService } from './fares.service';
import { z } from 'zod';


@Controller('fares')
export class FaresController {
    constructor(private readonly faresService:FaresService ) {}


    @UseGuards(JwtAuthGuard, StatusGuard)
    @Status('active')
    @Get()
    async getFares(){
        return await this.faresService.getCurrentFare();
    }

    
}
