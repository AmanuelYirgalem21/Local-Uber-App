import { z } from 'zod';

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