import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


export const driverEarningsQuerySchema = z.object({
  type: z
    .enum(['today', 'weekly', 'monthly', 'annual', 'custom'], {
      message: 'Type must be today, weekly, monthly, annual, or custom',
    })
    .default('today'),

  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be YYYY-MM-DD')
    .optional(),

  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be YYYY-MM-DD')
    .optional(),
}).refine(
  (data) => data.type !== 'custom' || (data.startDate && data.endDate),
  {
    message: 'startDate and endDate are required when type is custom',
    path: ['startDate'],
  }
);
export class DriverEarningsQueryDto extends createZodDto(driverEarningsQuerySchema) {
  @ApiProperty({
    enum: ['today', 'weekly', 'monthly', 'annual', 'custom'],
    default: 'today',
    example: 'weekly',
  })
  type!: 'today' | 'weekly' | 'monthly' | 'annual' | 'custom';

  @ApiProperty({
    type: String,
    example: '2025-01-01',
    description: 'Required only when type=custom (YYYY-MM-DD)',
    required: false,
  })
  startDate?: string;

  @ApiProperty({
    type: String,
    example: '2025-01-31',
    description: 'Required only when type=custom (YYYY-MM-DD)',
    required: false,
  })
  endDate?: string;
}



export const driverIdParamSchema = z.object({
  driverId: z
    .string()
    .refine(
      (id) => /^drv_[0-9a-f]{8}-[0-9a-f]{4}-4[0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/.test(id) ||
               /^drv_[0-9a-z]{25}$/.test(id), // CUID support
      { message: 'Invalid driver ID format' }
    ),
});