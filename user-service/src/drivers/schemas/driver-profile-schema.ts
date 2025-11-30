import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';



export const agreementSchema = z.object({
  agreed: z
    .literal(true)
    .refine((val) => val === true, {
      message: 'You must agree to the terms and conditions to continue.',
    }),
  marketingEmail: z.boolean(),
});
export class AgreementDto extends createZodDto(agreementSchema) {}



export const updateProfileSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  driverLicenseNumber: z.string().min(3, 'License number is required'),
  photo: z.url('photo must be a valid URL').optional(),

  
  vehiclePhoto: z.url('Vehicle photo must be a valid URL').optional(),
  model: z.string().min(2, 'Model is required'),
  productionYear: z
    .number()
    .int()
    .min(1990, 'Production year must be after 1990')
    .max(new Date().getFullYear(), 'Invalid year'),
  seatCount: z.number().int().min(1).max(10),
  color: z.string().min(2, 'Color is required'),
  plateNumber: z.string().min(3, 'Plate number is required'),
  boardNumber: z.string().min(3, 'Board number is required'),
});
export class UpdateProfileDto extends createZodDto(updateProfileSchema) {}



export const activateCodeSchema = z.object({
  code: z
    .string()
    .regex(/^\d{8}$/, 'Code must be exactly 8 digits'),
});
export class ActivateCodeDto extends createZodDto(activateCodeSchema) {}



export const passengerPhoneNumberSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^\+251\d{9}$/, 'Invalid phone number format. Use +2519XXXXXXXX'),
});
export class PassengerPhoneNumberDto extends createZodDto(passengerPhoneNumberSchema) {}




export const toggleStateSchema = z.object({
  state: z.enum(['online', 'offline']),
  currentLocation: z.object({
    lat: z.number().min(-90).max(90, 'Invalid latitude'),
    lng: z.number().min(-180).max(180, 'Invalid longitude'),
  }),
});
export class toggleStateSchemaDto extends createZodDto(toggleStateSchema) {}

////////////////---------



export const submitFeedbackSchema = z.object({
  feedback: z
    .string()
    .min(1, 'Feedback cannot be empty')
    .max(1000, 'Feedback must be 1000 characters or less')
    .trim(),
});

export class SubmitFeedbackDto extends createZodDto(submitFeedbackSchema) {
  @ApiProperty({
    description: 'Your feedback about the app, service, or suggestions',
    example: 'The meter sometimes lags when starting a trip. Please fix it!',
    minLength: 1,
    maxLength: 1000,
  })
  feedback!: string;
}









export const requestProfileUpdateSchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  phoneNumber: z.string().regex(/^\+251\d{9}$/).optional(),
  driverLicenseNumber: z.string().min(5).max(50).optional(),
  emergencyPhoneNumber: z.string().regex(/^\+251\d{9}$/).optional(),

  model: z.string().min(1).max(100).optional(),
  productionYear: z.coerce.number().int().min(1900).max(new Date().getFullYear() + 1).optional(),
  seatCount: z.coerce.number().int().min(1).max(50).optional(),
  color: z.string().min(1).max(50).optional(),
  plateNumber: z
    .string()
    .regex(/^([A-Z]{1,3}\d{3,5}|[A-Z]{1,3}\s\d{3,5})$/, 'Invalid Ethiopian plate format')
    .optional(),
  boardNumber: z.string().min(1).max(50).optional(),

  // These are URLs from client (if not uploading new files)
  photo: z.string().url().optional(),
  vehiclePhoto: z.string().url().optional(),
});

export class RequestProfileUpdateDto extends createZodDto(requestProfileUpdateSchema) {
  @ApiProperty({ example: 'Abebe Bekele', required: false })
  fullName?: string;

  @ApiProperty({ example: '+251911223344', required: false })
  phoneNumber?: string;

  @ApiProperty({ example: 'DL-12345-2020', required: false })
  driverLicenseNumber?: string;

  @ApiProperty({ example: '+251911998877', required: false })
  emergencyPhoneNumber?: string;

  @ApiProperty({ example: 'Toyota Corolla', required: false })
  model?: string;

  @ApiProperty({ example: 2020, required: false })
  productionYear?: number;

  @ApiProperty({ example: 4, required: false })
  seatCount?: number;

  @ApiProperty({ example: 'White', required: false })
  color?: string;

  @ApiProperty({ example: 'AA12345', required: false })
  plateNumber?: string;

  @ApiProperty({ example: 'BOARD-001', required: false })
  boardNumber?: string;

  @ApiProperty({ example: 'https://...', required: false })
  photo?: string;

  @ApiProperty({ example: 'https://...', required: false })
  vehiclePhoto?: string;
}





export const onlineDriversAdminQuerySchema = z.object({
  name: z
    .string()
    .optional()
    .describe('Search by driver full name (starts with)'),

  phoneNumber: z
    .string()
    .regex(/^\+251\d{9}$/, 'Must be Ethiopian phone number: +2519XXXXXXXX')
    .optional()
    .describe('Search by driver phone number'),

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
    .describe('Center latitude for distance sorting'),

  lng: z
    .string()
    .optional()
    .transform((v) => (v ? parseFloat(v) : undefined))
    .pipe(z.number().min(-180).max(180).optional())
    .describe('Center longitude for distance sorting'),
});

export class OnlineDriversAdminQueryDto extends createZodDto(onlineDriversAdminQuerySchema) {
  @ApiProperty({ example: 'Abebe', required: false })
  name?: string;

  @ApiProperty({ example: '+251911223344', required: false })
  phoneNumber?: string;

  @ApiProperty({ example: 1, minimum: 1, default: 1 })
  page!: number;

  @ApiProperty({ example: 20, minimum: 1, maximum: 100, default: 20 })
  limit!: number;

  @ApiProperty({ example: 9.0331, required: false })
  lat?: number;

  @ApiProperty({ example: 38.7621, required: false })
  lng?: number;
}








export const driverAdminQuerySchema = z.object({
  name: z.string().optional(),
  phoneNumber: z.string().optional(),
  status: z.string().optional(),
  minBalance: z.coerce.number().optional(),
  maxBalance: z.coerce.number().optional(),
  updateRequest: z.coerce.boolean().optional(),
  sortByEarnings: z.enum(['asc', 'desc']).optional().default('desc'),
  page: z.coerce.number().int().min(1).optional().default(1),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .optional()
    .default(10)
    .describe('Max 100 per page'),
});



export class GetDriversAdminQueryDto extends createZodDto(driverAdminQuerySchema) {
  @ApiPropertyOptional({ example: 'Abebe', description: 'Search by driver name (starts with)' })
  name?: string;

  @ApiPropertyOptional({ example: '+251911', description: 'Search by phone (starts with)' })
  phoneNumber?: string;

  @ApiPropertyOptional({ example: 'active', description: 'Filter by driver status' })
  status?: string;

  @ApiPropertyOptional({ type: Number, example: 5000, description: 'Minimum credit balance' })
  minBalance?: number;

  @ApiPropertyOptional({ type: Number, example: 50000, description: 'Maximum credit balance' })
  maxBalance?: number;

  @ApiPropertyOptional({
    type: Boolean,
    example: true,
    description: 'Show only drivers with pending profile update requests',
  })
  updateRequest?: boolean;

@ApiPropertyOptional({
  enum: ['asc', 'desc'],
  default: 'desc',
  example: 'desc',
  description: 'Sort by total earnings',
})
sortByEarnings!: 'asc' | 'desc';

@ApiProperty({ type: Number, minimum: 1, default: 1, example: 1 })
page!: number; // <-- must NOT be optional

@ApiProperty({ type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })
limit!: number; // <-- must NOT be optional

}









export const exportDriversQuerySchema = z.object({
  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be in YYYY-MM-DD format')
    .transform(val => `${val}T00:00:00+03:00`)
    .describe('Start date (inclusive) in YYYY-MM-DD'),

  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be in YYYY-MM-DD format')
    .transform(val => `${val}T23:59:59+03:00`)
    .describe('End date (inclusive) in YYYY-MM-DD'),
}).refine(data => new Date(data.startDate) <= new Date(data.endDate), {
  message: 'startDate must be before or equal to endDate',
});


export class ExportDriversQueryDto extends createZodDto(exportDriversQuerySchema) {
  @ApiProperty({
    example: '2025-01-01',
    description: 'Start date in YYYY-MM-DD format (inclusive)',
  })
  startDate!: string;

  @ApiProperty({
    example: '2025-11-18',
    description: 'End date in YYYY-MM-DD format (inclusive)',
  })
  endDate!: string;
}








export const driverIdParamSchema = z.object({
  driverId: z
    .string()
    .regex(/^drv_[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, 
      'Invalid driver ID format')
    .describe('Driver UUID with drv_ prefix'),
});



export const rejectProfileRequestSchema = z.object({
  rejectionReason: z
    .string()
    .min(10, 'Rejection reason must be at least 10 characters')
    .max(500, 'Rejection reason too long (max 500)')
    .describe('Clear reason why the profile update was rejected'),
});


export class RejectProfileRequestDto extends createZodDto(rejectProfileRequestSchema) {
  @ApiProperty({
    example: 'The provided driver license number belongs to another registered driver.',
    description: 'Admin reason for rejecting the profile update',
    minLength: 10,
    maxLength: 500,
  })
  rejectionReason!: string;
}



export const rejectVehicleRequestSchema = z.object({
  rejectionReason: z
    .string()
    .min(10, 'Rejection reason must be at least 10 characters')
    .max(500, 'Rejection reason too long (max 500)')
    .describe('Reason why the vehicle update was rejected'),
});

export class RejectVehicleRequestDto extends createZodDto(rejectVehicleRequestSchema) {
  @ApiProperty({
    example: 'Plate number already registered to another vehicle.',
    description: 'Admin reason for rejecting the vehicle update',
    minLength: 10,
    maxLength: 500,
  })
  rejectionReason!: string;
}









export const driverCreditsQuerySchema = z.object({
  page: z.coerce
    .number()
    .int()
    .min(1)
    .default(1)
    .describe('Page number (1-indexed)'),
  limit: z.coerce
    .number()
    .int()
    .min(1)
    .max(100)
    .default(10)
    .describe('Items per page (max 100)'),
});

export class DriverCreditsQueryDto extends createZodDto (driverCreditsQuerySchema) {
  @ApiProperty({ example: 1, minimum: 1, default: 1 })
  page!: number;

  @ApiProperty({ example: 10, minimum: 1, maximum: 100, default: 10 })
  limit!: number;
}






export const topUpCreditSchema = z.object({
  amount: z.coerce
    .number()
    .positive('Amount must be positive')
    .max(500000, 'Maximum top-up is 500,000 ETB')
    .describe('Top-up amount in ETB'),

  recipientAccount: z
    .string()
    .regex(/^\d{10,20}$/, 'Invalid bank account number')
    .describe('Recipient bank account (driver’s account)'),
});


export class TopUpCreditDto extends createZodDto(topUpCreditSchema) {
  @ApiProperty({
    example: 25000,
    description: 'Amount to add to driver balance (ETB)',
    minimum: 1,
    maximum: 500000,
  })
  amount!: number;

  @ApiProperty({
    example: '6037998877665544',
    description: "Driver's bank account number that received the deposit",
  })
  recipientAccount!: string;
}





export const driverPenaltiesQuerySchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});

export class DriverPenaltiesQueryDto extends createZodDto(driverPenaltiesQuerySchema) {
  @ApiProperty({ example: 1, minimum: 1, default: 1 })
  page!: number;

  @ApiProperty({ example: 10, minimum: 1, maximum: 100, default: 10 })
  limit!: number;
}








// schemas/create-penalty.schema.ts

// export const createPenaltySchema = z.object({
//   type: z.enum(['suspension', 'termination'], {
//     message: 'Type must be "suspension" or "termination"',
//   }),

//   title: z
//     .string()
//     .min(5, 'Title too short')
//     .max(100, 'Title too long'),

//   description: z
//     .string()
//     .min(10, 'Description must be at least 10 characters')
//     .max(1000, 'Description too long'),

//   startAt: z.coerce
//     .date()
//     .refine(
//       (date) => date.getTime() >= new Date().setHours(0, 0, 0, 0),
//       { message: 'Start date cannot be in the past' },
//     ),

//   endAt: z.coerce.date().optional().nullable(),
// })
//   // Suspension requires end date
//   .refine(
//     (data) => data.type !== 'suspension' || !!data.endAt,
//     {
//       message: 'Suspension must include an end date',
//       path: ['endAt'],
//     },
//   )
//   // End date must be >= start date if provided
//   .refine(
//     (data) => !data.endAt || data.endAt.getTime() >= data.startAt.getTime(),
//     {
//       message: 'End date cannot be before start date',
//       path: ['endAt'],
//     },
//   );



// export class CreatePenaltyDto extends createZodDto(createPenaltySchema) {
//   @ApiProperty({ enum: ['suspension', 'termination'], example: 'suspension' })
//   type!: 'suspension' | 'termination';

//   @ApiProperty({ example: 'Repeated Late Pickups' })
//   title!: string;

//   @ApiProperty({ example: 'Driver was late for 5+ rides in the past week despite warnings.' })
//   description!: string;

//   @ApiProperty({ example: '2025-11-20T00:00:00.000Z' })
//   startAt!: Date;

//   @ApiProperty({
//     example: '2025-11-27T23:59:59.000Z',
//     description: 'Required for suspension. Not applicable for termination.',
//     nullable: true,
//   })
//   endAt?: Date | null;
// }




export const createPenaltySchema = z.object({
  type: z.enum(['suspension', 'termination'], {
    message: 'Type must be "suspension" or "termination"',
  }),

  title: z.string().min(5, 'Title too short').max(100, 'Title too long'),

  description: z
    .string()
    .min(10, 'Description must be at least 10 characters')
    .max(1000, 'Description too long'),

  // ISO string instead of z.date()
  startAt: z
    .string()
    .datetime()
    .refine(
      (val) => {
        const date = new Date(val);
        return date.getTime() >= new Date().setHours(0, 0, 0, 0);
      },
      { message: 'Start date cannot be in the past' },
    ),

  endAt: z.string().datetime().optional().nullable(),
})
  // Suspension must have end date
  .refine(
    (data) => data.type !== 'suspension' || !!data.endAt,
    {
      message: 'Suspension must include an end date',
      path: ['endAt'],
    },
  )
  // endAt must be >= startAt
  .refine(
    (data) =>
      !data.endAt ||
      new Date(data.endAt).getTime() >= new Date(data.startAt).getTime(),
    {
      message: 'End date cannot be before start date',
      path: ['endAt'],
    },
  );





export class CreatePenaltyDto extends createZodDto(createPenaltySchema) {
  @ApiProperty({
    enum: ['suspension', 'termination'],
    example: 'suspension',
  })
  type!: 'suspension' | 'termination';

  @ApiProperty({ example: 'Repeated Late Pickups' })
  title!: string;

  @ApiProperty({
    example: 'Driver was late for 5+ rides in the past week despite warnings.',
  })
  description!: string;

  @ApiProperty({
    example: '2025-12-10T00:00:00.000Z',
    description: 'ISO Date string (required)',
  })
  startAt!: string;

  @ApiPropertyOptional({
    example: '2025-12-15T23:59:59.000Z',
    description: 'ISO Date string (required for suspension)',
    nullable: true,
  })
  endAt!: string | null | undefined;
}







// schemas/pending-drivers-query.schema.ts

export const pendingDriversQuerySchema = z.object({
  status: z
    .enum(['initialized', 'agreed', 'completed', 'rejected'], {
      message:
        'Status must be one of: initialized, agreed, completed, rejected',
    })
    .optional(),

  productionYear: z.coerce
    .number()
    .int()
    .min(1990)
    .max(new Date().getFullYear() + 1)
    .optional(),

  seatCount: z.coerce
    .number()
    .int()
    .min(2)
    .max(100)
    .optional(),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});



export class PendingDriversQueryDto extends createZodDto(pendingDriversQuerySchema) {
  @ApiPropertyOptional({
    enum: ['initialized', 'agreed', 'completed', 'rejected'],
    example: 'initialized',
    description: 'Filter by driver registration status',
  })
  // status!: string;

  @ApiPropertyOptional({
    type: Number,
    example: 2022,
    minimum: 1990,
    description: 'Filter by vehicle production year',
  })
  productionYear?: number;

  @ApiPropertyOptional({
    type: Number,
    example: 4,
    minimum: 2,
    description: 'Filter by vehicle seat count',
  })
  seatCount?: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, default: 1, example: 1 })
  page!: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })
  limit!: number;
}











export const exportPendingDriversQuerySchema = z.object({
  status: z
    .enum(['initialized', 'agreed', 'completed', 'rejected'], {
      message:
        'Status must be one of: initialized, agreed, completed, rejected',
    })
    .optional(),

  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be YYYY-MM-DD')
    .transform(val => `${val}T00:00:00+03:00`)
    .optional(),

  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be YYYY-MM-DD')
    .transform(val => `${val}T23:59:59+03:00`)
    .optional(),
}).refine(
  data => !data.startDate || !data.endDate || new Date(data.startDate) <= new Date(data.endDate),
  {
    message: 'startDate cannot be after endDate',
    path: ['startDate'],
  }
);



export class ExportPendingDriversQueryDto extends createZodDto(exportPendingDriversQuerySchema) {
  @ApiPropertyOptional({
    enum: ['initialized', 'agreed', 'completed', 'rejected'],
    example: 'initialized',
  })
  //status?: string;

  @ApiPropertyOptional({
    type: String,
    example: '2025-01-01',
    description: 'Filter from date (inclusive, YYYY-MM-DD)',
  })
  startDate?: string;

  @ApiPropertyOptional({
    type: String,
    example: '2025-12-31',
    description: 'Filter to date (inclusive, YYYY-MM-DD)',
  })
  endDate?: string;
}




// schemas/inactive-drivers-query.schema.ts

export const inactiveDriversQuerySchema = z.object({
  status: z
    .enum(['deleted', 'terminated'], {
      message: 'Status must be "deleted" or "terminated"',
    })
    .optional(),

  productionYear: z.coerce
    .number()
    .int()
    .min(1990)
    .max(new Date().getFullYear() + 1)
    .optional(),

  seatCount: z.coerce
    .number()
    .int()
    .min(2)
    .max(100)
    .optional(),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});



// schemas/export-inactive-drivers-query.schema.ts

export const exportInactiveDriversQuerySchema = z.object({
  status: z
    .enum(['deleted', 'terminated'], {
      message: 'Status must be "deleted" or "terminated"',
    })
    .optional(),

  startDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'startDate must be YYYY-MM-DD')
    .transform(val => `${val}T00:00:00+03:00`)
    .optional(),

  endDate: z
    .string()
    .regex(/^\d{4}-\d{2}-\d{2}$/, 'endDate must be YYYY-MM-DD')
    .transform(val => `${val}T23:59:59+03:00`)
    .optional(),
}).refine(
  data => !data.startDate || !data.endDate || new Date(data.startDate) <= new Date(data.endDate),
  {
    message: 'startDate cannot be after endDate',
    path: ['startDate'],
  }
);


export class ExportInactiveDriversQueryDto extends createZodDto(exportInactiveDriversQuerySchema) {
  @ApiPropertyOptional({
    enum: ['deleted', 'terminated'],
    example: 'terminated',
    description: 'Filter by deactivation reason',
  })
  status?: 'deleted' | 'terminated';

  @ApiPropertyOptional({
    type: String,
    example: '2025-01-01',
    description: 'Filter from deactivation date (inclusive)',
  })
  startDate?: string;

  @ApiPropertyOptional({
    type: String,
    example: '2025-12-31',
    description: 'Filter to deactivation date (inclusive)',
  })
  endDate?: string;
}