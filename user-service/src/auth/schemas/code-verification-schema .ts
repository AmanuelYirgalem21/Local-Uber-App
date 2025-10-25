import { z } from 'zod';

export const sourceQuerySchema = z.enum(['driver', 'admin'] as const, {
  error: "Invalid source. Must be either 'system' or 'admin'",
});

export const phoneNumberSchema = z.object({
  phoneNumber: z
    .string()
    .regex(/^\+251\d{9}$/, 'Invalid phone number format. Use +2519XXXXXXXX'),
});


export const verifyCodeSchema = phoneNumberSchema.extend({
  code: z.string().regex(/^\d{4}$/, 'Code must be exactly 4 digits'),
  deviceId: z
  .string()
  .min(1, 'Device ID is required')
  .max(20, 'Device ID must not exceed 20 characters'),
});


export const refreshTokenSchema = z.object({
  driverId: z
    .string()
    .uuid('Invalid driver ID format'),
  deviceId: z
    .string()
    .min(1, 'Device ID is required')
    .max(20, 'Device ID must not exceed 20 characters'),
  refreshToken: z
    .string()
    .min(1, 'Refresh token is required'),
});
