import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';



export const driverActivatedSchema = z.object({
  driverId: z.string().uuid(),
  deviceId: z.string(),
  fullName: z.string().min(2),
  phoneNumber: z.string().min(10).max(13),
  photo: z.url('photo must be a valid URL'),
  status: z.enum(['active']),
  state: z.enum(['offline', 'online']),
});




export const driverStateChangeSchema = z.object({
  driverId: z.string().uuid(),
  deviceId: z.string(),
  status: z.literal('active'),
  state: z.enum(['online', 'offline']),
  currentLocation: z.object({
    lat: z.number().min(-90).max(90),
    lng: z.number().min(-180).max(180),
  }),
});




export const checkDriverTripSchema = z.object({
  driverId: z.string().uuid(),
});








export const passengerPhoneNumberSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^\+251\d{9}$/, 'Invalid phone number format. Use +2519XXXXXXXX'),
});
export class PassengerPhoneNumberDto extends createZodDto(passengerPhoneNumberSchema) {}


export const startTripSchema = passengerPhoneNumberSchema.extend({
  pickupLocation: z
    .string()
    .min(1, 'Pickup location is required')
    .max(255, 'Pickup location must be 255 characters or less'),

  dropoffLocation: z
    .string()
    .max(255, 'Dropoff location must be 255 characters or less')
    .optional()
    .or(z.literal('').transform(() => undefined)),
});
export class StartTripDto extends createZodDto(startTripSchema) {}







export const updateTripSchema = z.object({
  tripId: z.string().uuid('Invalid trip ID format'),

  fare: z.number().positive('Fare must be positive'),

  distance: z.number().min(0, 'Distance cannot be negative'),

  currentLocation: z
    .object({
      lat: z.number().min(-90).max(90),
      lng: z.number().min(-180).max(180),
    })
    ,
});

export class UpdateTripDto extends createZodDto(updateTripSchema) {}



export const endTripSchema = updateTripSchema.extend({
  tripId: z.string().uuid('Invalid trip ID format'),

  dropoffLocation: z
    .string()
    .min(1, 'Dropoff location is required when ending trip')
    .max(255, 'Dropoff location must be 255 characters or less'),
});

export class EndTripDto extends createZodDto(endTripSchema) {}






export const pageAndLimitSchema = z.object({
  page: z
    .string()
    .default('1')
    .transform((val) => parseInt(val, 10))
    .refine((n) => n >= 1, { message: 'Page must be >= 1' })
    .default(1),

  limit: z
    .string()
    .default('10')
    .transform((val) => parseInt(val, 10))
    .refine((n) => n >= 1 && n <= 100, {
      message: 'Limit must be between 1 and 100',
    })
    .default(10),
});
export class PageAndLimitDto extends createZodDto(pageAndLimitSchema) {}








/////////-----

export const adminActiveTripsQuerySchema = z.object({
  name: z
    .string()
    .optional()
    .describe('Search drivers by full name (starts with)'),

  phoneNumber: z
    .string()
    .optional()
    .describe('Search drivers by phone number (partial match)'),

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

  lat: z
    .string()
    .optional()
    .transform((v) => (v ? parseFloat(v) : undefined))
    .pipe(z.number().min(-90).max(90).optional())
    .describe('Center latitude for distance sorting (defaults to company HQ)'),

  lng: z
    .string()
    .optional()
    .transform((v) => (v ? parseFloat(v) : undefined))
    .pipe(z.number().min(-180).max(180).optional())
    .describe('Center longitude for distance sorting (defaults to company HQ)'),
});

export class AdminActiveTripsQueryDto extends createZodDto(adminActiveTripsQuerySchema) {}











export const adminTripHistoryQuerySchema = z.object({
  name: z
    .string()
    .optional()
    .describe('Filter by driver full name (starts with)'),

  phoneNumber: z
    .string()
    .optional()
    .describe('Filter by driver phone number (partial match)'),

  status: z
    .enum(['inRoute', 'done', 'canceled'])
    .optional()
    .describe('Filter by trip status'),

  fareMin: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .pipe(z.number().min(0).optional()),

  fareMax: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .pipe(z.number().min(0).optional()),

  distanceMin: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .pipe(z.number().min(0).optional()),

  distanceMax: z
    .string()
    .optional()
    .transform((v) => (v ? Number(v) : undefined))
    .pipe(z.number().min(0).optional()),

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

export class AdminTripHistoryQueryDto extends createZodDto(adminTripHistoryQuerySchema) {
  @ApiProperty({ example: 'Abebe', required: false })
  name?: string;

  @ApiProperty({ example: '+251911', required: false })
  phoneNumber?: string;

  @ApiProperty({ enum: ['inRoute', 'done', 'canceled'], required: false })
  status?: 'inRoute' | 'done' | 'canceled';

  @ApiProperty({ example: 200, required: false, description: 'Minimum fare in ETB' })
  fareMin?: number;

  @ApiProperty({ example: 1000, required: false, description: 'Maximum fare in ETB' })
  fareMax?: number;

  @ApiProperty({ example: 5, required: false, description: 'Minimum distance in km' })
  distanceMin?: number;

  @ApiProperty({ example: 50, required: false, description: 'Maximum distance in km' })
  distanceMax?: number;

  @ApiProperty({ example: 1, minimum: 1, default: 1 })
  page!: number;

  @ApiProperty({ example: 20, minimum: 1, maximum: 100, default: 20 })
  limit!: number;
}













export const tripIdParamSchema = z.object({
  tripId: z.string().uuid('Invalid trip ID format'),
});

export class TripIdParamDto extends createZodDto(tripIdParamSchema) {
  @ApiProperty({ example: 'trip_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  tripId!: string;
}






export const exportTripHistoryQuerySchema = z.object({
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be in YYYY-MM-DD format')
    .transform((val) => `${val}T00:00:00.000Z`)
    .pipe(z.coerce.date()),

  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be in YYYY-MM-DD format')
    .transform((val) => `${val}T23:59:59.999Z`)
    .pipe(z.coerce.date()),
}).refine(
  (data) => data.endDate >= data.startDate,
  { message: 'endDate cannot be earlier than startDate', path: ['endDate'] }
);

export class ExportTripHistoryQueryDto extends createZodDto(exportTripHistoryQuerySchema) {
  @ApiProperty({
    example: '2025-04-01',
    description: 'Start date in YYYY-MM-DD format (inclusive)',
    type: String, // swagger input stays string
  })
  startDate!: Date;

  @ApiProperty({
    example: '2025-04-07',
    description: 'End date in YYYY-MM-DD format (inclusive)',
    type: String, // swagger shows string even though value becomes Date
  })
  endDate!: Date;
}






export const driverTripsParamSchema = z.object({
  driverId: z.string().uuid('Invalid driver ID format'),
});

export class DriverTripsParamDto extends createZodDto(driverTripsParamSchema) {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId!: string;
}

// Query schema (reusing your existing pagination pattern)
export const driverTripsQuerySchema = z.object({
  page: z
    .string()
    .default('1')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1))
    .default(1),

  limit: z
    .string()
    .default('10')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1).max(100))
    .default(10),
});

export class DriverTripsQueryDto extends createZodDto(driverTripsQuerySchema) {
  @ApiProperty({ example: 1, minimum: 1, default: 1 })
  page!: number;

  @ApiProperty({ example: 10, minimum: 1, maximum: 100, default: 10 })
  limit!: number;
}









export const passengerPhoneParamSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^\+251\d{9}$/, 'Phone number must be in +2519XXXXXXXX format'),
});

export class PassengerPhoneParamDto extends createZodDto(passengerPhoneParamSchema) {
  @ApiProperty({
    example: '+251911223344',
    description: 'Ethiopian passenger phone number',
  })
  phoneNumber!: string;
}

// Query filters
export const passengerTripsQuerySchema = z.object({
  status: z
    .enum(['inRoute', 'done', 'canceled'])
    .optional()
    .describe('Filter by trip status'),

  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be YYYY-MM-DD')
    .optional()
    .transform((val) => (val ? `${val}T00:00:00.000Z` : undefined)),

  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be YYYY-MM-DD')
    .optional()
    .transform((val) => (val ? `${val}T23:59:59.999Z` : undefined)),

  page: z
    .string()
    .default('1')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1))
    .default(1),

  limit: z
    .string()
    .default('10')
    .transform((v) => parseInt(v, 10))
    .pipe(z.number().min(1).max(100))
    .default(10),
});

export class PassengerTripsQueryDto extends createZodDto(passengerTripsQuerySchema) {
  @ApiProperty({ enum: ['inRoute', 'done', 'canceled'], required: false })
  status?: 'inRoute' | 'done' | 'canceled';

  @ApiProperty({ example: '2025-04-01', required: false })
  startDate!: string | undefined;

  @ApiProperty({ example: '2025-04-30', required: false })
  endDate!: string | undefined;

  @ApiProperty({ example: 1, minimum: 1, default: 1 })
  page!: number;

  @ApiProperty({ example: 10, minimum: 1, maximum: 100, default: 10 })
  limit!: number;
}
