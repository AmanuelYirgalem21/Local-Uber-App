import { FeedbacksService } from './feedbacks.service';
import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';

@Controller('feedbacks')
export class FeedbacksController {
    constructor (private readonly feedbacksService:FeedbacksService){}


@Get()
async getFeedbacks(
  @Query('search') search?: string,
  @Query('status') status?: string, // all | handled | ongoing | unread
  @Query('page') page = '1',
  @Query('limit') limit = '10',
) {
  return this.feedbacksService.getFeedbacks({
    search,
    status,
    page: Number(page),
    limit: Number(limit),
  });
}


@Get('export')
async exportFeedbacks(
  @Query('status') status?: string,         // all | handled | ongoing | unread
  @Query('startDate') startDate?: string,   // ISO string
  @Query('endDate') endDate?: string,       // ISO string
) {
  return this.feedbacksService.exportFeedbacksToCsv({ status, startDate, endDate });
}


@Get(':id')
async getFeedbackById(@Param('id') id: string) {
  return this.feedbacksService.getFeedbackById(id);
}


@Patch(':id')
async updateFeedbackStatus(
  @Param('id') id: string,
  @Body('status') status: any, // using any instead of FeedbackStatus
) {
  return this.feedbacksService.updateFeedbackStatus(id, status);
}


@Delete(':id')
async deleteFeedback(@Param('id') id: string) {
  return this.feedbacksService.deleteFeedback(id);
}



}
