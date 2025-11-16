import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';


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
