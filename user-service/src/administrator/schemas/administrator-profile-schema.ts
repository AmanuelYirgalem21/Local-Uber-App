import { z } from 'zod';
import { createZodDto } from 'nestjs-zod';
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// schemas/admin-admins-query.schema.ts

export const adminAdminsQuerySchema = z.object({
  search: z.string().optional(),

  type: z
    .enum(['all', 'super', 'general'], {
      message: 'Type must be "all", "super", or "general"',
    })
    .default('all'),

  status: z
    .enum(['all', 'active', 'pending', 'deleted'], {
      message: 'Status must be "all", "active", "pending", or "deleted"',
    })
    .default('all'),

  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(10),
});


// dto/admin-admins-query.dto.ts


export class AdminAdminsQueryDto extends createZodDto(adminAdminsQuerySchema) {
  @ApiPropertyOptional({
    example: 'Abebe',
    description: 'Search by name, phone, or email',
  })
  search?: string;

  @ApiPropertyOptional({
    enum: ['all', 'super', 'general'],
    default: 'all',
    example: 'super',
  })
  type!: 'all' | 'super' | 'general';

  @ApiPropertyOptional({
    enum: ['all', 'active', 'pending', 'deleted'],
    default: 'all',
    example: 'active',
  })
  status!: 'all' | 'active' | 'pending' | 'deleted';

  @ApiPropertyOptional({ type: Number, minimum: 1, default: 1, example: 1 })
  page!: number;

  @ApiPropertyOptional({ type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })
  limit!: number;
}


// schemas/admin-id-param.schema.ts

export const adminIdParamSchema = z.object({
  id: z
    .string()
    .regex(/^adm_[0-9a-fA-F]{8}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{4}-[0-9a-fA-F]{12}$/, {
      message: 'Invalid admin ID format. Must start with "adm_" and be a valid UUID',
    }),
});






// schemas/update-admin-body.schema.ts

export const updateAdminBodySchema = z.object({
  fullName: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(100)
    .optional(),

  email: z
    .string()
    .email('Invalid email format')
    .optional(),

  phoneNumber: z
    .string()
    .regex(/^\+251[79]\d{8}$/, 'Must be valid Ethiopian number: +2519... or +2517...')
    .optional(),

  type: z
    .enum(['super', 'general'], {
      message: 'Type must be "super" or "general"',
    })
    .optional(),

  status: z
    .enum(['pending', 'active', 'deleted'], {
      message: 'Status must be "pending", "active", or "deleted"',
    })
    .optional(),
}).refine(
  (data) => Object.keys(data).length > 0,
  { message: 'At least one field must be provided to update' }
);


export class UpdateAdminDto extends createZodDto(updateAdminBodySchema) {
  @ApiPropertyOptional({ example: 'Abebe Kebede' })
  fullName?: string;

  @ApiPropertyOptional({ example: 'abebe@yourcompany.com' })
  email?: string;

  @ApiPropertyOptional({ example: '+251911223344' })
  phoneNumber?: string;

  @ApiPropertyOptional({ enum: ['super', 'general'], example: 'general' })
  type?: 'super' | 'general';

  @ApiPropertyOptional({ enum: ['pending', 'active', 'deleted'], example: 'active' })
  status?: 'pending' | 'active' | 'deleted';
}


// schemas/create-admin-body.schema.ts
export const createAdminBodySchema = z.object({
  fullName: z
    .string()
    .min(2, 'Full name must be at least 2 characters')
    .max(100, 'Full name too long'),

  email: z
    .string()
    .email('Invalid email format')
    .toLowerCase(),

  phoneNumber: z
    .string()
    .regex(/^\+251[79]\d{8}$/, 'Must be valid Ethiopian number: +251911... or +251711...'),

  type: z.enum(['super', 'general'], {
    message: 'Type must be "super" or "general"',
  }),
});




export class CreateAdminDto extends createZodDto(createAdminBodySchema) {
  @ApiProperty({ example: 'Abebe Kebede', description: 'Full name of the admin' })
  fullName!: string;

  @ApiProperty({ example: 'abebe@yourcompany.com', description: 'Unique email address' })
  email!: string;

  @ApiProperty({ example: '+251911223344', description: 'Ethiopian mobile number' })
  phoneNumber!: string;

  @ApiProperty({ enum: ['super', 'general'], example: 'general' })
  type!: 'super' | 'general';
}



// src/schemas/update-my-profile-body.schema.ts

export const updateMyProfileBodySchema = z.object({
  fullName: z.string().min(2).max(100).optional(),
  email: z.string().email().optional(),
  phoneNumber: z
    .string()
    .regex(/^\+251[79]\d{8}$/, 'Invalid Ethiopian phone number')
    .optional(),

  oldPassword: z.string().min(6).optional(),
  newPassword: z.string().min(8).optional(),
  confirmPassword: z.string().optional(),
}).refine(
  (data) => {
    const hasPasswordFields = data.oldPassword || data.newPassword || data.confirmPassword;
    if (!hasPasswordFields) return true;
    return data.oldPassword && data.newPassword && data.confirmPassword;
  },
  { message: 'oldPassword, newPassword and confirmPassword are required together' }
).refine(
  (data) => !data.newPassword || data.newPassword === data.confirmPassword,
  { message: 'New password and confirm password must match', path: ['confirmPassword'] }
);


export class UpdateMyProfileDto extends createZodDto(updateMyProfileBodySchema) {
  @ApiPropertyOptional({ example: 'Abebe Kebede' })
  fullName?: string;

  @ApiPropertyOptional({ example: 'abebe@company.com' })
  email?: string;

  @ApiPropertyOptional({ example: '+251911223344' })
  phoneNumber?: string;

  @ApiPropertyOptional({ description: 'Required only when changing password' })
  oldPassword?: string;

  @ApiPropertyOptional({ minLength: 8, description: 'Required when changing password' })
  newPassword?: string;

  @ApiPropertyOptional({ description: 'Must match newPassword' })
  confirmPassword?: string;
}