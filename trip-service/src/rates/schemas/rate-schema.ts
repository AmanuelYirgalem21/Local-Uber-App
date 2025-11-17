import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';




const timeRegex = /^([0-1]?[0-9]|2[0-3]):[0-5][0-9]:[0-5][0-9]$/; // HH:mm:ss

export const updateRateSchema = z.object({
  type: z.enum(['regular', 'night', 'peak', 'weekend']),

  startTime: z
    .string()
    .regex(timeRegex, 'Invalid time format. Use HH:mm:ss')
    .optional(),

  endTime: z
    .string()
    .regex(timeRegex, 'Invalid time format. Use HH:mm:ss')
    .optional(),

  minimumFare: z.number().positive('minimumFare must be positive'),
  maximumFare: z.number().positive('maximumFare must be positive'),
  flagDownFee: z.number().positive('flagDownFee must be positive'),
  perKmFee: z.number().positive('perKmFee must be positive'),
  perMinFee: z.number().positive('perMinFee must be positive'),
})
.refine(
  (data) => {
    if (['regular', 'night'].includes(data.type)) {
      return !!data.startTime && !!data.endTime;
    }
    return true;
  },
  { message: 'startTime and endTime are required for regular and night rates', path: ['startTime'] }
)
.refine(
  (data) => data.maximumFare >= data.minimumFare,
  { message: 'maximumFare must be >= minimumFare', path: ['maximumFare'] }
);


export class UpdateRateDto extends createZodDto(updateRateSchema) {
  @ApiProperty({ enum: ['regular', 'night', 'peak', 'weekend'], example: 'night' })
  type!: 'regular' | 'night' | 'peak' | 'weekend';

  @ApiProperty({ example: '18:00:00', required: false })
  startTime?: string;

  @ApiProperty({ example: '06:00:00', required: false })
  endTime?: string;

  @ApiProperty({ example: 60.0 })
  minimumFare!: number;

  @ApiProperty({ example: 600.0 })
  maximumFare!: number;

  @ApiProperty({ example: 50.0 })
  flagDownFee!: number;

  @ApiProperty({ example: 15.0 })
  perKmFee!: number;

  @ApiProperty({ example: 2.5 })
  perMinFee!: number;
}


export const rateIdParamSchema = z.object({
  id: z.string().uuid('Invalid rate ID format'),
});

export class RateIdParamDto extends createZodDto(rateIdParamSchema) {
  @ApiProperty({ example: 'rate_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id!: string;
}






export const fetchHolidaysQuerySchema = z.object({
  year: z
    .string()
    .regex(/^\d{4}$/, 'Year must be a 4-digit number')
    .transform((val) => parseInt(val, 10))
    .refine((y) => y >= 2000 && y <= 2100, {
      message: 'Year must be between 2000 and 2100',
    }),
});

export class FetchHolidaysQueryDto extends createZodDto(fetchHolidaysQuerySchema) {
  @ApiProperty({
    example: 2025,
    description: 'Ethiopian calendar year to fetch holidays for',
    minimum: 2000,
    maximum: 2100,
  })
  year!: number;
}






export const createCustomHolidaySchema = z.object({
  date: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'Date must be in YYYY-MM-DD format')
    .refine((d) => {
      const date = new Date(d);
      return !isNaN(date.getTime()) && date.getFullYear() >= 2000 && date.getFullYear() <= 2100;
    }, 'Invalid or out-of-range date'),

  name: z
    .string()
    .min(3, 'Holiday name must be at least 3 characters')
    .max(100, 'Holiday name too long')
    .trim(),
});

export class CreateCustomHolidayDto extends createZodDto(createCustomHolidaySchema) {
  @ApiProperty({
    example: '2025-12-25',
    description: 'Holiday date in YYYY-MM-DD (Gregorian)',
  })
  date!: string;

  @ApiProperty({
    example: 'Company Anniversary',
    description: 'Name of the custom holiday or event',
  })
  name!: string;
}







export const holidayIdParamSchema = z.object({
  id: z.string().uuid('Invalid holiday ID format'),
});

export class HolidayIdParamDto extends createZodDto(holidayIdParamSchema) {
  @ApiProperty({
    example: 'holi_3fa85f64-5717-4562-b3fc-2c963f66afa6',
    description: 'UUID of the holiday to delete',
  })
  id!: string;
}