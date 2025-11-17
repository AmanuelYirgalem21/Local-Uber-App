import { FeedbacksService } from './feedbacks.service';
import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, NotFoundException,  UseInterceptors, UploadedFiles } from '@nestjs/common';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { MessagePattern, EventPattern, Payload } from '@nestjs/microservices';
import { FileUploadInterceptor } from 'src/common/interceptors/file-upload.interceptor';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiQuery, ApiParam } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';
import { AdminFeedbacksQueryDto, ExportFeedbacksQueryDto, FeedbackIdParamDto, UpdateFeedbackStatusDto } from './schemas/feedback-profile-schema';
import { AdminFeedbacksResponseDataDto, ExportFeedbacksResponseDataDto, FeedbackDetailResponseDataDto, UpdateFeedbackResponseDataDto, DeleteFeedbackResponseDataDto } from './responses/feedbacks-response';
import { adminFeedbacksQuerySchema, exportFeedbacksQuerySchema, feedbackIdParamSchema, updateFeedbackStatusSchema } from './schemas/feedback-profile-schema';











@Controller('feedbacks')
export class FeedbacksController {
    constructor (private readonly feedbacksService:FeedbacksService){}


// @Get()
// async getFeedbacks(
//   @Query('search') search?: string,
//   @Query('status') status?: string, // all | handled | ongoing | unread
//   @Query('page') page = '1',
//   @Query('limit') limit = '10',
// ) {
//   return this.feedbacksService.getFeedbacks({
//     search,
//     status,
//     page: Number(page),
//     limit: Number(limit),
//   });
// }



@Get()
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get all driver feedback (Admin only)'
})
@ApiQuery({
  type: AdminFeedbacksQueryDto,
  required: false,
})
@ApiSuccessResponse('Feedbacks retrieved successfully.', AdminFeedbacksResponseDataDto)

@ApiErrorResponse(400, 'Invalid status')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
async getFeedbacks(
  @Query(new ZodValidationPipe(adminFeedbacksQuerySchema))
  query: AdminFeedbacksQueryDto,
) {
  return this.feedbacksService.getFeedbacks(query);
}





// @Get('export')
// async exportFeedbacks(
//   @Query('status') status?: string,         // all | handled | ongoing | unread
//   @Query('startDate') startDate?: string,   // ISO string
//   @Query('endDate') endDate?: string,       // ISO string
// ) {
//   return this.feedbacksService.exportFeedbacksToCsv({ status, startDate, endDate });
// }





@Get('export')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Export feedbacks to CSV (Admin only)',
})
@ApiQuery({
  type: ExportFeedbacksQueryDto,
  required: false,
})
@ApiSuccessResponse('Feedback CSV generated successfully.', ExportFeedbacksResponseDataDto)

@ApiErrorResponse(400, 'Invalid date format. Use YYYY-MM-DD')
@ApiErrorResponse(400, 'endDate cannot be earlier than startDate')
@ApiErrorResponse(404, 'No feedback records found for the selected filters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')

async exportFeedbacks(
  @Query(new ZodValidationPipe(exportFeedbacksQuerySchema))
  query: ExportFeedbacksQueryDto,
) {
  return this.feedbacksService.exportFeedbacksToCsv(query);
}





// @Get(':id')
// async getFeedbackById(@Param('id') id: string) {
//   return this.feedbacksService.getFeedbackById(id);
// }










@Get(':id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Get feedback detail by ID (Admin only)',

})
@ApiParam({
  name: 'id',
  type: String,
  description: 'Feedback UUID',
  example: 'fbk_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiSuccessResponse('Feedback retrieved successfully.', FeedbackDetailResponseDataDto)

@ApiErrorResponse(400, 'Invalid feedback ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Feedback not found')

async getFeedbackById(
  @Param(new ZodValidationPipe(feedbackIdParamSchema))
  params: FeedbackIdParamDto,
) {
  return this.feedbacksService.getFeedbackById(params.id);
}








// @Patch(':id')
// async updateFeedbackStatus(
//   @Param('id') id: string,
//   @Body('status') status: any, // using any instead of FeedbackStatus
// ) {
//   return this.feedbacksService.updateFeedbackStatus(id, status);
// }





@Patch(':id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Update feedback status (Admin only)',
})
@ApiParam({
  name: 'id',
  type: String,
  example: 'fbk_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiBody({ type: UpdateFeedbackStatusDto })
@ApiSuccessResponse('Feedback status updated successfully.', UpdateFeedbackResponseDataDto)

@ApiErrorResponse(400, 'Invalid feedback ID')
@ApiErrorResponse(400, 'status must be one of: handled, ongoing, unread')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Feedback not found')

async updateFeedbackStatus(
  @Param(new ZodValidationPipe(feedbackIdParamSchema)) params: { id: string },
  @Body(new ZodValidationPipe(updateFeedbackStatusSchema)) body: UpdateFeedbackStatusDto,
) {
  return this.feedbacksService.updateFeedbackStatus(params.id, body);
}






// @Delete(':id')
// async deleteFeedback(@Param('id') id: string) {
//   return this.feedbacksService.deleteFeedback(id);
// }






@Delete(':id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Delete feedback permanently (Admin only)',

})
@ApiParam({
  name: 'id',
  type: String,
  example: 'fbk_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiSuccessResponse('Feedback deleted successfully.', DeleteFeedbackResponseDataDto)

@ApiErrorResponse(400, 'Invalid feedback ID format')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin only')
@ApiErrorResponse(404, 'Feedback not found')

async deleteFeedback(
  @Param(new ZodValidationPipe(feedbackIdParamSchema))
  params: { id: string },
) {
  return this.feedbacksService.deleteFeedback(params.id);
}


}
