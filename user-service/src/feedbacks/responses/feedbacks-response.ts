import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// src/feedbacks/responses/admin-feedbacks.dto.ts

export class FeedbackAdminItemDto {
  @ApiProperty({ example: 'Abebe Bekele' })
  fullName: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ example: 'The meter lags when starting a trip. Please fix!' })
  feedback: string;

  @ApiProperty({ enum: ['handled', 'ongoing', 'unread'], example: 'unread' })
  status: 'handled' | 'ongoing' | 'unread';

  @ApiProperty({ example: '2025-11-17T20:10:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2 days ago', description: 'Human-readable time ago' })
  timeAgo: string;
}

class PaginationDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 284 })
  total: number;

  @ApiProperty({ example: 15 })
  totalPages: number;
}

class FeedbackStatsDto {
  @ApiProperty({ example: 47 })
  unread: number;

  @ApiProperty({ example: 89 })
  ongoing: number;

  @ApiProperty({ example: 148 })
  handled: number;

  @ApiProperty({ example: 284 })
  total: number;
}

export class AdminFeedbacksResponseDataDto {
  @ApiProperty({ type: [FeedbackAdminItemDto] })
  feedbacks: FeedbackAdminItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;

  @ApiProperty({ type: FeedbackStatsDto })
  stats: FeedbackStatsDto;
}










// src/feedbacks/responses/export-feedbacks-response.dto.ts

export class ExportFeedbacksResponseDataDto {
  @ApiProperty({
    example: 'https://macha-taxi.s3.amazonaws.com/feedback-reports/feedback_2025-11-17_1731839200.csv',
    description: 'Presigned S3 URL — valid for 1 hour',
  })
  url: string;

  @ApiProperty({ example: 284 })
  totalRecords: number;

  @ApiProperty({ example: '2025-01-01 to 2025-12-31' })
  dateRange: string;

  @ApiProperty({ example: 'unread' })
  filteredStatus: string;

  @ApiProperty({ example: '2025-11-17T20:20:00+03:00', description: 'Generated at (EAT)' })
  generatedAtEAT: string;
}











// src/feedbacks/responses/feedback-detail.dto.ts

export class FeedbackDetailDto {
  @ApiProperty({ example: 'fbk_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Abebe Bekele' })
  driverName: string;

  @ApiProperty({ example: '+251911223344' })
  driverPhone: string;

  @ApiProperty({ example: 'The meter freezes when I accept a trip. Please fix!' })
  message: string;

  @ApiProperty({ enum: ['unread', 'ongoing', 'handled'], example: 'unread' })
  status: 'unread' | 'ongoing' | 'handled';

  @ApiProperty({ example: '2025-11-17T20:10:00.000Z' })
  submittedAtUTC: string;

  @ApiProperty({ example: '2025-11-17T23:10:00+03:00', description: 'Submitted at (EAT)' })
  submittedAtEAT: string;

  @ApiProperty({ example: '3 hours ago' })
  timeAgo: string;

  @ApiProperty({ example: true, description: 'Is this feedback urgent? (unread > 48h)' })
  isUrgent: boolean;
}

export class FeedbackDetailResponseDataDto {
  @ApiProperty({ type: FeedbackDetailDto })
  feedback: FeedbackDetailDto;
}








// src/feedbacks/responses/update-feedback-response.dto.ts

export class UpdatedFeedbackDto {
  @ApiProperty({ example: 'fbk_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Abebe Bekele' })
  driverName: string;

  @ApiProperty({ example: '+251911223344' })
  driverPhone: string;

  @ApiProperty({ example: 'The meter freezes...' })
  message: string;

  @ApiProperty({ enum: ['handled', 'ongoing', 'unread'], example: 'handled' })
  status: 'handled' | 'ongoing' | 'unread';

  @ApiProperty({ example: '2025-11-17T23:10:00+03:00' })
  updatedAtEAT: string;

  @ApiProperty({ example: 'Status changed from unread to handled by Admin' })
  changeLog: string;
}

export class UpdateFeedbackResponseDataDto {
  @ApiProperty({ type: UpdatedFeedbackDto })
  feedback: UpdatedFeedbackDto;
}









// src/feedbacks/responses/delete-feedback-response.dto.ts

export class DeletedFeedbackDto {
  @ApiProperty({ example: 'fbk_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Abebe Bekele' })
  driverName: string;

  @ApiProperty({ example: '+251911223344' })
  driverPhone: string;

  @ApiProperty({ example: 'The meter freezes...' })
  message: string;

  @ApiProperty({ example: '2025-11-17T23:50:00+03:00', description: 'Deleted at (EAT)' })
  deletedAtEAT: string;
}

export class DeleteFeedbackResponseDataDto {
  @ApiProperty({ type: DeletedFeedbackDto })
  feedback: DeletedFeedbackDto;
}