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








class ActivatedDriverDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: '+966501234567' })
  phoneNumber: string;

  @ApiProperty({ example: 'Ahmed Mohamed' })
  fullName: string;

  @ApiPropertyOptional({ example: 'DL-987654' })
  driverLicenseNumber?: string | null;

  @ApiPropertyOptional({ example: '+966501112233' })
  emergencyPhoneNumber?: string | null;

  @ApiPropertyOptional({ example: 'https://s3.amazonaws.com/driver-photos/abc123.jpg' })
  photo?: string | null;

  // Fixed literal — this endpoint ONLY returns 'active'
  @ApiProperty({
    example: 'active',
    description: 'Driver is now fully activated and ready to receive trips',
  })
  status: 'active';

  @ApiProperty({ example: true })
  marketingEmail: boolean;

  @ApiProperty({ example: 0 })
  balance: number;

  @ApiProperty({ example: 0 })
  totalEarning: number;

  @ApiProperty({ example: '2025-04-01T10:00:00.000Z' })
  createdAt: Date;

  @ApiProperty({ example: '2025-04-05T14:30:00.000Z' })
  updatedAt: Date;

  @ApiProperty({ example: '2025-04-03T09:15:00.000Z' })
  approvedAt: Date;
}

export class ActivateResponseDataDto {
  @ApiProperty({ type: ActivatedDriverDto })
  driver: ActivatedDriverDto;

  @ApiProperty({
    enum: ['online', 'offline'] as const,
    example: 'offline',
    description: 'Real-time state of the device that performed activation',
  })
  deviceState: 'online' | 'offline';
}








class PassengerBasicDto {
  @ApiProperty({ example: 'pas_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;
}

class PassengerExistingDto extends PassengerBasicDto {
  @ApiProperty({ example: 42, description: 'Total completed trips' })
  totalTrips: number;

  @ApiProperty({
    type: String,
    nullable: true,
    example: '2025-01-15T10:30:00.000Z',
    description: 'Timestamp of the first completed trip',
  })
  firstTripAt: string | null;
}

// Used when passenger is newly created (only basic info)
export class PassengerCreatedDataDto {
  @ApiProperty({ type: PassengerBasicDto })
  passenger: PassengerBasicDto;
}

// Used when passenger already exists (full info)
export class PassengerRetrievedDataDto {
  @ApiProperty({ type: PassengerExistingDto })
  passenger: PassengerExistingDto;
}










// Shared location DTO (re-usable)
class DriverLocationDto {
  @ApiProperty({ example: 9.0331, description: 'Latitude' })
  lat: number;

  @ApiProperty({ example: 38.7621, description: 'Longitude' })
  lng: number;
}

// Minimal driver device info returned in responses
class DriverDeviceInfoDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId: string;

  @ApiProperty({ example: 'device_abc123xyz' })
  deviceId: string;

  @ApiProperty({ enum: ['online', 'offline'] })
  state: 'online' | 'offline';

  @ApiProperty({ type: DriverLocationDto })
  currentLocation: DriverLocationDto;
}

// Used when driver just goes online/offline (or already in that state)
export class ToggleStateBasicResponseDto {
  // No `data` field — we only return message
}

// Used when we switch devices (previous device forced offline)
export class ToggleStateSwitchedDataDto {
  @ApiProperty({
    description: 'Current device is now online, previous online device was forced offline',
    type: DriverDeviceInfoDto,
  })
  currentDevice: DriverDeviceInfoDto;

  @ApiProperty({
    description: 'Previous device that was online',
    type: DriverDeviceInfoDto,
  })
  previousDevice: DriverDeviceInfoDto;
}





//////////----------------
export class SubmitFeedbackResponseDataDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId: string;

  @ApiProperty({ example: '2025-04-05T12:30:00.000Z' })
  submittedAt: string;

  @ApiProperty({ example: 'The meter sometimes lags when starting a trip...' })
  feedback: string;
}

export class SubmitFeedbackSuccessDto {
  @ApiProperty({ type: SubmitFeedbackResponseDataDto })
  feedback: SubmitFeedbackResponseDataDto;
}




// src/drivers/responses/delete-driver-response.dto.ts

export class DeleteDriverResponseDataDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId: string;

  @ApiProperty({ example: 'deleted' })
  status: 'deleted';

  @ApiProperty({ example: '2025-11-17T08:08:00.000Z' })
  deletedAt: string;
}

export class DeleteDriverSuccessDto {
  @ApiProperty({ type: DeleteDriverResponseDataDto })
  driver: DeleteDriverResponseDataDto;
}






export class PendingProfileUpdateDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId: string;

  @ApiProperty({ example: '2025-11-17T08:11:00.000Z' })
  submittedAt: string;

  @ApiProperty({ example: 'pending' })
  status: 'pending';

  @ApiProperty({ example: true, description: 'Whether new photo was uploaded' })
  photoUploaded: boolean;

  @ApiProperty({ example: true, description: 'Whether new vehicle photo was uploaded' })
  vehiclePhotoUploaded: boolean;
}

export class ProfileUpdateResponseDataDto {
  @ApiProperty({ type: PendingProfileUpdateDto })
  update: PendingProfileUpdateDto;
}








// src/drivers/responses/online-drivers-admin.dto.ts

class LocationPointDto {
  @ApiProperty({ example: 9.0456 })
  lat: number;

  @ApiProperty({ example: 38.7701 })
  lng: number;
}

export class OnlineDriverAdminDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Abebe Bekele' })
  fullName: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ example: 'https://macha-taxi.s3.amazonaws.com/driver-photos/...' })
  photo: string;

  @ApiProperty({ example: 2.4, description: 'Distance from center (km)' })
  distance: number;
}

class FleetStatsDto {
  @ApiProperty({ example: 47 })
  totalFiltered: number;

  @ApiProperty({ example: 284 })
  totalOnlineDrivers: number;

  @ApiProperty({ example: 89 })
  totalActiveTrips: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 3 })
  totalPages: number;
}

export class OnlineDriversAdminResponseDataDto {
  @ApiProperty({ type: [OnlineDriverAdminDto] })
  drivers: OnlineDriverAdminDto[];

  @ApiProperty({ type: FleetStatsDto })
  meta: FleetStatsDto;
}