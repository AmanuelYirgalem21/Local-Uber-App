import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const adminNotificationsQuerySchema = z.object({
  type: z.enum(['all', 'general', 'targeted']).default('all').optional(),
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});


export class AdminNotificationsQueryDto extends createZodDto(adminNotificationsQuerySchema) {
  @ApiPropertyOptional({
    enum: ['all', 'general', 'targeted'],
    default: 'all',
    example: 'targeted',
  })
  type?: 'all' | 'general' | 'targeted';

  @ApiPropertyOptional({
    example: 'weekend bonus',
    description: 'Search in title (case-insensitive)',
  })
  search?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, default: 1, example: 1 })
  page!: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })
  limit!: number;
}


export const adminTargetedDriversQuerySchema = z.object({
  search: z.string().trim().optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});



export class AdminTargetedDriversQueryDto extends createZodDto(adminTargetedDriversQuerySchema) {
  @ApiPropertyOptional({
    example: 'Abebe',
    description: 'Search by full name or phone number',
  })
  search?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, default: 1, example: 1 })
  page!: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })
  limit!: number;
}





export const adminCreateNotificationSchema = z.object({
  title: z.string().min(1, 'Title is required').max(100),
  summery: z.string().min(1, 'Summary is required').max(150),
  content: z.string().min(1, 'Content is required'),
  type: z.enum(['general', 'targeted']),
  driverIds: z
    .array(z.string().regex(/^drv_[a-zA-Z0-9]+$/, 'Invalid driver ID format'))
    .optional(),
}).refine(
  (data) => data.type !== 'targeted' || (data.driverIds && data.driverIds.length > 0),
  {
    message: 'driverIds are required and must not be empty for targeted notifications',
    path: ['driverIds'],
  },
);


export class AdminCreateNotificationDto extends createZodDto(adminCreateNotificationSchema) {
  @ApiProperty({ example: 'Weekend Bonus Alert!' })
  title!: string;

  @ApiProperty({ example: 'Earn extra 500 birr this weekend!' })
  summery!: string;

  @ApiProperty({ example: 'Complete 15 rides between Friday and Sunday to unlock bonus.' })
  content!: string;

  @ApiProperty({ enum: ['general', 'targeted'] })
  type!: 'general' | 'targeted';

  @ApiPropertyOptional({
    type: [String],
    example: ['drv_abc123', 'drv_xyz789'],
    description: 'Required only when type = targeted',
  })
  driverIds?: string[];
}