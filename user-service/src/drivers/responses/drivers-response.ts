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









// dto/driver-admin-response.dto.ts

class DriverAdminItemDto {
  @ApiProperty({ example: 'active' })
  status: string;

  @ApiProperty({ example: 'Abebe Bekele' })
  name: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ example: '+251911998877', nullable: true })
  emergencyPhoneNumber: string | null;

  @ApiProperty({ example: 'DL-12345678' })
  driverLicenseNumber: string;

  @ApiProperty({ example: 28450.5, description: 'Current credit balance' })
  creditBalance: number;

  @ApiProperty({ example: 1250000.75, description: 'Total earnings from completed trips' })
  totalEarnings: number;

  @ApiProperty({ example: '2024-01-15T10:30:00+03:00' })
  registeredAt: string;

  @ApiProperty({ example: '2024-01-20T08:15:00+03:00', nullable: true })
  approvedAt: string | null;
}

export class GetDriversAdminResponseDto {
  @ApiProperty({ type: [DriverAdminItemDto] })
  drivers: DriverAdminItemDto[];

  @ApiProperty({ example: 342 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 35, description: 'Total pages = ceil(total / limit)' })
  totalPages: number;
}







export class ExportDriversResponseDto {
  @ApiProperty({
    example: 'https://s3.amazonaws.com/bucket/driver-reports/drivers-20251118-174521.csv',
    description: 'Pre-signed URL to download the CSV file (valid for 1 hour)',
  })
  url!: string;
}









// dto/driver-admin-detail-response.dto.ts

class VehicleDto {
  @ApiProperty({ example: 'Toyota Corolla' })
  model: string;

  @ApiProperty({ example: 'White' })
  color: string;

  @ApiProperty({ example: 'AA12345' })
  plateNumber: string;

  @ApiProperty({ example: 'B-5678' })
  boardNumber: string;

  @ApiProperty({ example: 4 })
  seatCount: number;

  @ApiProperty({ example: 2020 })
  productionYear: number;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../vehicle.jpg' })
  vehiclePhoto: string;
}

class DocumentDto {
  @ApiProperty({ example: 'https://s3.amazonaws.com/.../title.jpg' })
  vehicleTitle: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../license.jpg' })
  driverLicense: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../id.jpg' })
  governmentID: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../tax.jpg' })
  taxClearanceCertificate: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../insurance.jpg' })
  thirdPartyInsurance: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../poa.jpg' })
  powerOfAttorney: string;

  @ApiProperty()
  createdAt: string;

  @ApiProperty()
  updatedAt: string;
}

class PendingUpdatesDto {
  @ApiPropertyOptional({
    type: 'object',
    description: 'Pending profile changes (null if none)',
    additionalProperties: true,
    nullable: true,
  })
  profile: Record<string, any> | null;

  @ApiPropertyOptional({
    type: 'object',
    description: 'Pending vehicle changes (null if none)',
    additionalProperties: true,
    nullable: true,
  })
  vehicle: Record<string, any> | null;
}

export class DriverAdminDetailResponseDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Abebe Bekele' })
  fullName: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ enum: ['pending', 'approved', 'rejected', 'inactive'] })
  status: string;

  @ApiProperty({ example: 'DL-987654321' })
  driverLicenseNumber: string;

  @ApiProperty({ example: '+251977889900', nullable: true })
  emergencyPhoneNumber: string | null;

  @ApiProperty({ example: 28450.75 })
  balance: number;

  @ApiProperty({ example: 1520000 })
  totalEarning: number;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../profile.jpg', nullable: true })
  photo: string | null;

  @ApiProperty({ example: '2025-01-15T10:30:00+03:00' })
  createdAt: string;

  @ApiProperty({ example: '2025-01-20T08:15:00+03:00', nullable: true })
  approvedAt: string | null;

  @ApiProperty({ example: 'Missing insurance document', nullable: true })
  rejectionReason: string | null;

  @ApiPropertyOptional({ type: VehicleDto, nullable: true })
  vehicle: VehicleDto | null;

  @ApiProperty({ type: PendingUpdatesDto })
  pendingUpdates: PendingUpdatesDto;

  @ApiPropertyOptional({ type: DocumentDto, nullable: true })
  documents: DocumentDto | null;
}




// dto/driver-profile-pending-response.dto.ts

class CurrentDriverDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Abebe Bekele' })
  fullName: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ example: 'DL-123456789' })
  driverLicenseNumber: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../current-photo.jpg', nullable: true })
  photo: string | null;
}

class RequestedChangesDto {
  @ApiProperty({ example: 'Abebe Kebede Bekele' })
  fullName: string;

  @ApiProperty({ example: '+251911998877' })
  phoneNumber: string;

  @ApiProperty({ example: 'DL-987654321' })
  driverLicenseNumber: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../new-photo.jpg', nullable: true })
  photo: string | null;
}

export class DriverProfilePendingResponseDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId: string;

  @ApiProperty({ type: CurrentDriverDto })
  current!: CurrentDriverDto;

  @ApiProperty({ type: RequestedChangesDto })
  requested!: RequestedChangesDto;

  @ApiProperty({ example: '2025-11-17T14:22:10.123Z' })
  createdAt!: string;
}









// dto/driver-vehicle-pending-response.dto.ts

class CurrentVehicleDto {
  @ApiProperty({ example: 'Toyota Corolla' })
  model: string;

  @ApiProperty({ example: 'White' })
  color: string;

  @ApiProperty({ example: 'AA12345' })
  plateNumber: string;

  @ApiProperty({ example: 'B-5678' })
  boardNumber: string;

  @ApiProperty({ example: 4 })
  seatCount: number;

  @ApiProperty({ example: 2019 })
  productionYear: number;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../current-vehicle.jpg' })
  vehiclePhoto: string;
}

class RequestedVehicleDto {
  @ApiProperty({ example: 'Hyundai Accent' })
  model: string;

  @ApiProperty({ example: 'Silver' })
  color: string;

  @ApiProperty({ example: 'BB98765' })
  plateNumber: string;

  @ApiProperty({ example: 'B-9012' })
  boardNumber: string;

  @ApiProperty({ example: 4 })
  seatCount: number;

  @ApiProperty({ example: 2021 })
  productionYear: number;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../new-vehicle.jpg' })
  vehiclePhoto: string;

  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId: string;

  @ApiProperty({ example: '2025-11-18T09:15:30.123Z' })
  createdAt: string;
}

export class DriverVehiclePendingResponseDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId: string;

  @ApiPropertyOptional({
    type: CurrentVehicleDto,
    description: 'Current approved vehicle (may be null if driver has no vehicle yet)',
    nullable: true,
  })
  current: CurrentVehicleDto | null;

  @ApiProperty({ type: RequestedVehicleDto })
  requested!: RequestedVehicleDto;

  @ApiProperty({ example: '2025-11-18T09:15:30.123Z' })
  createdAt!: string;
}




export class ApproveProfileResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Driver profile update approved successfully.' })
  message!: string;

  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId!: string;
}



// dto/reject-profile-response.dto.ts

export class RejectProfileResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Driver profile update rejected.' })
  message!: string;

  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId!: string;

  @ApiProperty({
    example: 'The provided driver license number belongs to another registered driver.',
  })
  rejectionReason!: string;
}







export class ApproveVehicleResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Vehicle info update approved successfully.' })
  message!: string;

  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId!: string;
}








// dto/reject-vehicle-response.dto.ts

export class RejectVehicleResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Vehicle update rejected.' })
  message!: string;

  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId!: string;

  @ApiProperty({ example: 'Plate number already registered to another vehicle.' })
  rejectionReason!: string;
}




// dto/upload-driver-documents-response.dto.ts

class UploadedDocumentsDto {
  @ApiProperty({ example: 'https://s3.amazonaws.com/.../vehicle-title.jpg', nullable: true })
  vehicleTitle: string | null;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../license.jpg', nullable: true })
  driverLicense: string | null;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../id.jpg', nullable: true })
  governmentID: string | null;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../tax.jpg', nullable: true })
  taxClearanceCertificate: string | null;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../insurance.jpg', nullable: true })
  thirdPartyInsurance: string | null;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../poa.jpg', nullable: true })
  powerOfAttorney: string | null;
}

export class UploadDriverDocumentsResponseDto {
  @ApiProperty({ example: 'Driver documents uploaded successfully.' })
  message!: string;

  @ApiProperty({ type: UploadedDocumentsDto })
  documents!: UploadedDocumentsDto;
}






// dto/driver-credit-item.dto.ts

class DriverCreditItemDto {
  @ApiProperty({ example: 'crd_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 5000.0, description: 'Amount in ETB' })
  amount: number;

  @ApiProperty({ example: '6037xxxxxxxxxxxx' })
  recipientAccount: string;

  @ApiProperty({
    example: 'https://s3.amazonaws.com/.../deposit-slip.jpg',
    nullable: true,
  })
  attachment: string | null;

  @ApiProperty({ example: '2025-11-17T14:30:00.000Z' })
  depositedAt: string;
}

class PaginationDto {
  @ApiProperty({ example: 47 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 5 })
  totalPages: number;

  @ApiProperty({ example: 10 })
  limit: number;
}

export class GetDriverCreditsResponseDto {
  @ApiProperty({ type: PaginationDto })
  pagination!: PaginationDto;

  @ApiProperty({ type: [DriverCreditItemDto] })
  credits!: DriverCreditItemDto[];
}









// dto/top-up-credit-response.dto.ts

class CreatedCreditDto {
  @ApiProperty({ example: 'crd_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 25000.0 })
  amount: number;

  @ApiProperty({ example: '6037998877665544' })
  recipientAccount: string;

  @ApiProperty({ example: 'https://s3.amazonaws.com/.../deposit-slip.jpg', nullable: true })
  attachment: string | null;

  @ApiProperty({ example: '2025-11-18T10:30:00.000Z' })
  depositedAt: string;
}

export class TopUpCreditResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Credit top-up successful.' })
  message!: string;

  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId!: string;

  @ApiProperty({ type: CreatedCreditDto })
  credit!: CreatedCreditDto;
}








// dto/driver-penalty-response.dto.ts

class DriverPenaltyItemDto {
  @ApiProperty({ example: 'pnl_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Speeding Violation' })
  title: string;

  @ApiProperty({ example: 'Exceeded speed limit by 30 km/h in city zone' })
  description: string;

  @ApiProperty({ example: '2025-11-10T08:00:00.000Z' })
  startAt: string;

  @ApiProperty({ example: '2025-11-17T08:00:00.000Z', nullable: true })
  endAt: string | null;
}


export class GetDriverPenaltiesResponseDto {
  @ApiProperty({ type: [DriverPenaltyItemDto] })
  penalties!: DriverPenaltyItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination!: PaginationDto;
}








class CreatedPenaltyDto {
  @ApiProperty({ example: 'pnl_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'drv_...' })
  driverId: string;

  @ApiProperty({ enum: ['suspension', 'termination'] })
  type: 'suspension' | 'termination';

  @ApiProperty({ example: 'Repeated Late Pickups' })
  title: string;

  @ApiProperty({ example: 'Driver was late...' })
  description: string;

  @ApiProperty({ example: '2025-11-20T00:00:00.000Z' })
  startAt: string;

  @ApiProperty({ example: '2025-11-27T23:59:59.000Z', nullable: true })
  endAt: string | null;

  @ApiProperty({ example: '2025-11-18T10:30:00.000Z' })
  createdAt: string;
}

export class CreatePenaltyResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Driver penalized successfully (suspension).' })
  message!: string;

  @ApiProperty({ type: CreatedPenaltyDto })
  penalty!: CreatedPenaltyDto;
}






// dto/pending-driver-item.dto.ts

class VehicleSummaryDto {
  @ApiProperty({ example: 'Toyota Corolla' })
  model: string;

  @ApiProperty({ example: 2021 })
  productionYear: number;

  @ApiProperty({ example: 4 })
  seatCount: number;

  @ApiProperty({ example: 'AA12345' })
  plateNumber: string;

  @ApiProperty({ example: 'White' })
  color: string;
}

export class PendingDriverItemDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Abebe Bekele' })
  fullName: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ enum: ['initialized', 'agreed', 'completed', 'rejected'] })
  status: string;

  @ApiProperty({ example: 0 })
  balance: number;

  @ApiPropertyOptional({ type: VehicleSummaryDto, nullable: true })
  vehicle: VehicleSummaryDto | null;
}


export class PendingDriversResponseDto {
  @ApiProperty({ type: [PendingDriverItemDto] })
  drivers!: PendingDriverItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination!: PaginationDto;
}




// dto/reverse-rejection-response.dto.ts

export class ReverseRejectionResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Driver rejection has been reversed.' })
  message!: string;

  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId!: string;

  @ApiProperty({ example: 'completed' })
  status!: string;
}






export class ExportPendingDriversResponseDto {
  @ApiProperty({
    example: 'https://s3.amazonaws.com/.../pending-driver-reports-20251118.csv',
    description: 'Pre-signed URL to download the CSV (expires in 1 hour)',
  })
  url!: string;
}




export class InactiveDriverItemDto {
  @ApiProperty({ example: 'drv_...' })
  id: string;

  @ApiProperty({ example: 'Kebede Alemayehu' })
  fullName: string;

  @ApiProperty({ example: '+251944556677' })
  phoneNumber: string;

  @ApiProperty({ enum: ['deleted', 'terminated'] })
  status: 'deleted' | 'terminated';

  @ApiProperty({ example: 12450 })
  balance: number;

  @ApiPropertyOptional({ type: VehicleSummaryDto, nullable: true })
  vehicle: VehicleSummaryDto | null;
}


export class InactiveDriversResponseDto {
  @ApiProperty({ type: [InactiveDriverItemDto] })
  drivers!: InactiveDriverItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination!: PaginationDto;
}






export class ExportInactiveDriversResponseDto {
  @ApiProperty({
    example: 'https://s3.amazonaws.com/.../inactive-driver-reports-20251118.csv',
    description: 'Pre-signed download URL (expires in 1 hour)',
  })
  url!: string;
}





export class RestoreDriverResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Driver has been restored from terminated to active.' })
  message!: string;

  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  driverId!: string;

  @ApiProperty({ example: 'active' })
  newStatus!: string;
}