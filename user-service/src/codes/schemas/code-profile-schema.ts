import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export const adminActivationCodesQuerySchema = z.object({
  status: z.enum(['active', 'used', 'expired']).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});


export class AdminActivationCodesQueryDto extends createZodDto(adminActivationCodesQuerySchema) {
  @ApiPropertyOptional({
    enum: ['active', 'used', 'expired'],
    example: 'active',
    description: 'Filter activation codes by status',
  })
  status?: 'active' | 'used' | 'expired';

  @ApiPropertyOptional({
    type: Number,
    minimum: 1,
    default: 1,
    example: 1,
  })
  page!: number;

  @ApiPropertyOptional({
    type: Number,
    minimum: 1,
    maximum: 100,
    default: 10,
    example: 10,
  })
  limit!: number;
}







export const adminExportActivationCodesQuerySchema = z.object({
  status: z.enum(['active', 'used', 'expired']).optional(),
  startDate: z.string().datetime({ message: 'startDate must be a valid ISO 8601 date' }).optional(),
  endDate: z.string().datetime({ message: 'endDate must be a valid ISO 8601 date' }).optional(),
}).refine((data) => {
  if (data.startDate && data.endDate) {
    return new Date(data.startDate) <= new Date(data.endDate);
  }
  return true;
}, {
  message: 'startDate must be earlier than or equal to endDate',
  path: ['endDate'],
});


export class AdminExportActivationCodesQueryDto extends createZodDto(adminExportActivationCodesQuerySchema) {
  @ApiPropertyOptional({
    enum: ['active', 'used', 'expired'],
    example: 'active',
  })
  status?: 'active' | 'used' | 'expired';

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    example: '2025-01-01T00:00:00.000Z',
    description: 'ISO 8601 format',
  })
  startDate?: string;

  @ApiPropertyOptional({
    type: String,
    format: 'date-time',
    example: '2025-12-31T23:59:59.999Z',
    description: 'ISO 8601 format',
  })
  endDate?: string;
}






export const adminReactivateCodeSchema = z.object({
  code: z
    .string({ error: 'Code is required' })
    .trim()
    .min(1, 'Code cannot be empty')
    .regex(/^[A-Z0-9]+$/, 'Code must contain only uppercase letters and numbers'),
});



export class AdminReactivateCodeDto extends createZodDto(adminReactivateCodeSchema) {
  @ApiProperty({
    example: 'ACT849201',
    description: 'The activation code to reactivate (must be expired)',
  })
  code!: string;
}



export const adminVerificationCodesQuerySchema = z.object({
  phoneNumber: z
    .string()
    .trim()
    .regex(/^[\+0-9\s\-\(\)]*$/, 'Invalid phone number format')
    .optional(),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export class AdminVerificationCodesQueryDto extends createZodDto(adminVerificationCodesQuerySchema) {
  @ApiPropertyOptional({
    example: '+251911223344',
    description: 'Search by phone number (supports partial match)',
  })
  phoneNumber?: string;

  @ApiPropertyOptional({ type: Number, minimum: 1, default: 1, example: 1 })
  page!: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })
  limit!: number;
}





export const adminGenerateVerificationCodeSchema = z.object({
  phoneNumber: z
    .string({ error: 'Phone number is required' })
    .trim()
    .regex(
      /^\+?[0-9]{10,15}$/,
      'Phone number must be valid (10–15 digits, optional leading +)',
    ),
});


export class AdminGenerateVerificationCodeDto extends createZodDto(adminGenerateVerificationCodeSchema) {
  @ApiProperty({
    example: '+251911223344',
    description: 'Phone number in international format',
  })
  phoneNumber!: string;
}






