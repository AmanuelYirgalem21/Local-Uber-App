import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

class AgreeTermsDriverDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({
    example: 'agreed',
    description: 'Driver status is updated to "agreed" upon successful acceptance',
  })
  status: 'agreed';

  @ApiPropertyOptional({
    type: Boolean,
    nullable: true,
    example: true,
    description: 'Driver preference for receiving marketing emails',
  })
  marketingEmail?: boolean | null;
}

export class AgreeTermsDataDto {
  @ApiProperty({ type: AgreeTermsDriverDto })
  driver: AgreeTermsDriverDto;
}




class UpdatedDriverDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId: string;

  @ApiProperty({ example: 'Ahmed Mohamed' })
  fullName: string;

  @ApiProperty({ example: 'DL-987654' })
  driverLicenseNumber: string;

  // Fixed literal — only possible value after this endpoint
  @ApiProperty({
    example: 'completed',
    description: 'Profile completion sets status to "completed"',
  })
  status: 'completed';
}

class UpdatedVehicleDto {
  @ApiProperty({ example: 'Toyota Camry' })
  model: string;

  @ApiProperty({ example: 2022 })
  productionYear: number;

  @ApiProperty({ example: 4 })
  seatCount: number;

  @ApiProperty({ example: 'White' })
  color: string;

  @ApiProperty({ example: 'ABC-1234' })
  plateNumber: string;

  @ApiProperty({ example: 'T-567' })
  boardNumber: string;

  @ApiPropertyOptional({
    example: 'https://s3.amazonaws.com/bucket/vehicle-photos/abc123.jpg',
    description: 'URL of uploaded vehicle photo (if provided)',
  })
  vehiclePhoto?: string | null;
}

export class UpdateProfileDataDto {
  @ApiProperty({ type: UpdatedDriverDto })
  driver: UpdatedDriverDto;

  @ApiProperty({ type: UpdatedVehicleDto })
  vehicle: UpdatedVehicleDto;
}









export enum ActivationChannel {
  SMS = 'sms',
  TELEGRAM = 'telegram',
}

class RejectedDriverDto {
  @ApiProperty({ example: 'drv_123' })
  id: string;

  @ApiProperty({ example: 'rejected' })
  status: 'rejected';

  @ApiProperty({ example: 'Photo of license is blurry. Please upload a clear image.' })
  rejectionReason: string;
}

export class RejectedResponseDataDto {
  @ApiProperty({ type: RejectedDriverDto })
  driver: RejectedDriverDto;
}

class PendingReviewDriverDto {
  @ApiProperty({ example: 'drv_123' })
  id: string;

  @ApiProperty({ example: 'completed' })
  status: 'completed';
}

export class PendingReviewResponseDataDto {
  @ApiProperty({ type: PendingReviewDriverDto })
  driver: PendingReviewDriverDto;
}

class UnderReviewDriverDto {
  @ApiProperty({ example: 'drv_123' })
  id: string;

  @ApiProperty({ example: 'approved' })
  status: 'approved';

  @ApiPropertyOptional({
    enum: ActivationChannel,
    example: 'whatsapp',
    description: 'Channel used for current activation code',
  })
  channel?: ActivationChannel | null;
}

export class UnderReviewResponseDataDto {
  @ApiProperty({ type: UnderReviewDriverDto })
  driver: UnderReviewDriverDto;
}