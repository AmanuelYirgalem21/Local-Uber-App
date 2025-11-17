import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export const adminFeedbacksQuerySchema = z.object({
  search: z
    .string()
    .optional()
    .describe('Search by driver name or phone number'),

  status: z
    .enum(['all', 'handled', 'ongoing', 'unread'])
    .default('all')
    .describe('Filter by feedback status'),

  page: z
    .string()
    .default('1')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1))
    .default(1),

  limit: z
    .string()
    .default('20')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1).max(100))
    .default(20),
});

export class AdminFeedbacksQueryDto extends createZodDto(adminFeedbacksQuerySchema) {
  @ApiProperty({ example: 'Abebe', required: false })
  search?: string;

  @ApiProperty({ enum: ['all', 'handled', 'ongoing', 'unread'], default: 'all' })
  status!: 'all' | 'handled' | 'ongoing'  | 'unread';

  @ApiProperty({ example: 1, minimum: 1, default: 1 })
  page!: number;

  @ApiProperty({ example: 20, minimum: 1, maximum: 100, default: 20 })
  limit!: number;
}










export const exportFeedbacksQuerySchema = z.object({
  status: z
    .enum(['all', 'handled', 'ongoing', 'unread'])
    .default('all')
    .describe('Filter by feedback status'),

  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be YYYY-MM-DD')
    .optional()
    .transform((val) => (val ? `${val}T00:00:00.000Z` : undefined))
    .describe('Start date in YYYY-MM-DD (inclusive)'),

  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be YYYY-MM-DD')
    .optional()
    .transform((val) => (val ? `${val}T23:59:59.999Z` : undefined))
    .describe('End date in YYYY-MM-DD (inclusive)'),
}).refine(
  (data) => {
    if (data.startDate && data.endDate) {
      return new Date(data.endDate) >= new Date(data.startDate);
    }
    return true;
  },
  { message: 'endDate cannot be earlier than startDate', path: ['endDate'] }
);

export class ExportFeedbacksQueryDto extends createZodDto(exportFeedbacksQuerySchema) {
  @ApiProperty({ enum: ['all', 'handled', 'ongoing', 'unread'], default: 'all' })
  status!: 'all' | 'handled' | 'ongoing' | 'unread';

  @ApiProperty({ example: '2025-01-01', required: false, nullable: true })
  startDate!: string | undefined;

  @ApiProperty({ example: '2025-12-31', required: false, nullable: true })
  endDate!: string | undefined;
}





export const feedbackIdParamSchema = z.object({
  id: z.string().uuid('Invalid feedback ID format'),
});

export class FeedbackIdParamDto extends createZodDto(feedbackIdParamSchema) {
  @ApiProperty({
    example: 'fbk_3fa85f64-5717-4562-b3fc-2c963f66afa6',
    description: 'UUID of the feedback',
  })
  id!: string;
}




// src/feedbacks/schemas/update-feedback-status.schema.ts

export const updateFeedbackStatusSchema = z.object({
  status: z.enum(['handled', 'ongoing', 'unread']).refine(val => !!val, {
    message: 'status is required',
  }),
  note: z
    .string()
    .max(500, 'Internal note too long')
    .optional()
    .describe('Optional internal note for admin team'),
});

export class UpdateFeedbackStatusDto extends createZodDto(updateFeedbackStatusSchema) {
  @ApiProperty({
    enum: ['handled', 'ongoing', 'unread'],
    example: 'handled',
    description: 'New status of the feedback',
  })
  status!: 'handled' | 'ongoing' | 'unread';

  @ApiProperty({
    example: 'Driver called. Issue resolved. Fix deployed in v2.8.',
    required: false,
  })
  note?: string;
}





