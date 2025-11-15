import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { DriverStatus } from '@prisma/client';

export class RefreshTokenDataDto {
  @ApiProperty({ example: '3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId: string;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...' })
  accessToken: string;

  @ApiProperty({ example: 'abcd1234refreshToken' })
  refreshToken: string;
}






enum PenaltyType {
  suspension = 'suspension',
  termination = 'termination',
}

class PenaltyDto {
  @ApiProperty({ example: 'Repeated policy violations' })
  title: string;

  @ApiProperty({ enum: PenaltyType })
  type: PenaltyType;

  @ApiProperty({ example: 'Multiple passenger complaints received.' })
  description: string;

  @ApiProperty({ example: '2025-11-01T00:00:00.000Z' })
  startAt: Date;

  @ApiPropertyOptional({
    example: '2025-12-01T00:00:00.000Z',
    description: 'null means permanent termination',
    nullable: true,
  })
  endAt?: Date | null;
}

class VerifyOtpDriverDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ enum: DriverStatus, example: DriverStatus.active })
  status: DriverStatus;

  @ApiPropertyOptional({
    example: 'Missing vehicle registration document',
    description: 'Only present if registration was rejected',
  })
  rejectionReason?: string;

  @ApiPropertyOptional({
    type: PenaltyDto,
    description: 'Only included when status is suspended or terminated',
  })
  penalty?: PenaltyDto;
}

export class VerifyOtpDataDto {
  @ApiProperty({ type: VerifyOtpDriverDto })
  driver: VerifyOtpDriverDto;

  @ApiProperty({ example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6...' })
  accessToken: string;

  @ApiProperty({ example: 'ref_abc123def456ghi789jkl' })
  refreshToken: string;
}