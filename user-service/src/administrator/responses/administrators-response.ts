import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// dto/admin-admin-item.dto.ts

export class AdminAdminItemDto {
  @ApiProperty({ example: 'adm_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Abebe Kebede' })
  fullName: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ example: 'abebe@yourcompany.com' })
  email: string;

  @ApiProperty({ enum: ['super', 'general'] })
  type: 'super' | 'general';

  @ApiProperty({ enum: ['pending', 'active', 'deleted'] })
  status: 'pending' | 'active' | 'deleted';

  @ApiProperty({ example: '2025-01-15T10:30:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-11-18T14:20:00.000Z', nullable: true })
  deletedAt?: string | null;
}

class PaginationDto {
  @ApiProperty({ example: 42 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 5 })
  totalPages: number;

  @ApiProperty({ example: 10 })
  limit: number;
}

export class AdminAdminsResponseDto {
  @ApiProperty({ type: [AdminAdminItemDto] })
  admins!: AdminAdminItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination!: PaginationDto;
}


// dto/admin-profile.dto.ts

export class AdminProfileDto {
  @ApiProperty({ example: 'adm_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id!: string;

  @ApiProperty({ example: 'Abebe Kebede' })
  fullName!: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber!: string;

  @ApiProperty({ example: 'abebe@yourcompany.com' })
  email!: string;

  @ApiProperty({ enum: ['super', 'general'] })
  type!: 'super' | 'general';

  @ApiProperty({ enum: ['pending', 'active', 'deleted'] })
  status!: 'pending' | 'active' | 'deleted';

  @ApiPropertyOptional({ example: 'https://s3.amazonaws.com/.../abebe.jpg' })
  photo?: string | null;

  @ApiProperty({ example: '2025-01-15T10:30:00.000Z' })
  createdAt!: string;

  @ApiPropertyOptional({ example: '2025-01-15T11:00:00.000Z' })
  verifiedAt?: string | null;

  @ApiPropertyOptional({ example: '2025-11-18T14:20:00.000Z' })
  deletedAt?: string | null;
}


// src/dto/admin-profile.dto.ts (already exists — just extend)
export class RestoreAdminResponseDto {
  @ApiProperty({ example: 'Admin "Abebe Kebede" restored successfully as ACTIVE' })
  message!: string;

  @ApiProperty({ type: AdminProfileDto })
  admin!: AdminProfileDto;
}





export class MyProfileResponseDto {
  @ApiProperty({ example: 'adm_...' })
  id!: string;

  @ApiProperty({ example: 'Abebe Kebede' })
  fullName!: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber!: string;

  @ApiProperty({ example: 'abebe@company.com' })
  email!: string;

  @ApiPropertyOptional({ example: 'https://s3.amazonaws.com/.../photo.jpg' })
  photo?: string | null;

  @ApiProperty({ enum: ['pending', 'active', 'deleted'] })
  status!: string;

  @ApiProperty({ enum: ['super', 'general'] })
  type!: string;

  @ApiProperty({ example: '2025-01-01T10:00:00.000Z' })
  createdAt!: string;
}