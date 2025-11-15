import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';




export const phoneNumberSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^\+251\d{9}$/, 'Invalid phone number format. Use +2519XXXXXXXX'),
});
export class SendOtpDto extends createZodDto(phoneNumberSchema) {}







export const verifyOtpSchema = phoneNumberSchema.extend({
  code: z.string().regex(/^\d{4}$/, 'Code must be exactly 4 digits'),
  deviceId: z
  .string()
  .min(1, 'Device ID is required')
  .max(20, 'Device ID must not exceed 20 characters'),
});
export class VerifyOtpDto extends createZodDto(verifyOtpSchema) {}








export const refreshTokenSchema = z.object({
  deviceId: z
    .string()
    .min(1, 'Device ID is required')
    .max(20, 'Device ID must not exceed 20 characters'),
  refreshToken: z
    .string()
    .min(1, 'Refresh token is required'),
});
export class RefreshTokenDto extends createZodDto(refreshTokenSchema) {}








export const activateCodeSchema = z.object({
  code: z
    .string()
    .regex(/^\d{8}$/, 'Code must be exactly 8 digits'),
});