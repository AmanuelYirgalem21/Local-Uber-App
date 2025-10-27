import { z } from 'zod';

export const agreementSchema = z.object({
  id: z.uuid({ message: 'Invalid user ID' }), 
  agreed: z.boolean(),
  marketingEmail: z.boolean(),
});


export const updateProfileSchema = z.object({
  fullName: z.string().min(2, 'Full name is required'),
  driverLicenseNumber: z.string().min(3, 'License number is required'),
  
  vehiclePhoto: z.url('Vehicle photo must be a valid URL'),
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