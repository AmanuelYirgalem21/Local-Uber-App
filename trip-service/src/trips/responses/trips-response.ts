import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// Re-usable location (you probably already have this, but just in case)
class LocationDto {
  @ApiProperty({ example: 9.0331, description: 'Latitude' })
  lat: number;

  @ApiProperty({ example: 38.7621, description: 'Longitude' })
  lng: number;
}

// Main Trip DTO returned on start
export class StartedTripDto {
  @ApiProperty({ example: 'trip_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'drv_123' })
  driverId: string;

  @ApiProperty({ example: '+251911223344' })
  passengerPhoneNumber: string;

  @ApiProperty({ example: 'Bole, near Airport Road' })
  pickupLocation: string;

  @ApiProperty({ example: 'Piassa, near St. George Church', nullable: true })
  dropoffLocation: string | null;

  @ApiProperty({ example: '2025-04-05T10:30:00.000Z' })
  pickupAt: Date;

  @ApiProperty({ example: null, nullable: true })
  dropoffAt: Date | null;

  @ApiProperty({ enum: ['inRoute', 'completed'], example: 'inRoute' })
  status: 'inRoute' | 'done';

  @ApiProperty({ example: null, nullable: true })
  fare: number | null;

  @ApiProperty({ example: null, nullable: true })
  distance: number | null;

  @ApiProperty({ example: null, nullable: true })
  duration: number | null;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;

}

// Response wrapper
export class StartTripResponseDataDto {
  @ApiProperty({ type: StartedTripDto })
  trip: StartedTripDto;
}












// Reusable
class LocationPointDto {
  @ApiProperty({ example: 9.0331, description: 'Latitude' })
  lat: number;

  @ApiProperty({ example: 38.7621, description: 'Longitude' })
  lng: number;
}

export class UpdatedTripDto {
  @ApiProperty({ example: 'trip_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'drv_123' })
  driverId: string;

  @ApiProperty({ example: '+251911223344' })
  passengerPhoneNumber: string;

  @ApiProperty({ example: 'Bole Medhanealem' })
  pickupLocation: string;

  @ApiProperty({ example: 'Piassa', nullable: true })
  dropoffLocation: string | null;

  @ApiProperty({ example: '2025-04-05T10:30:00.000Z' })
  pickupAt: Date;

  @ApiProperty({ example: null, nullable: true })
  dropoffAt: Date | null;

  @ApiProperty({ example: 285.5, description: 'Current accumulated fare in ETB' })
  fare: number;

  @ApiProperty({ example: 12.4, description: 'Total distance traveled in kilometers' })
  distance: number;

  @ApiProperty({ example: 1, description: 'Duration in whole hours (floor)' })
  duration: number;

  @ApiProperty({ enum: ['inRoute', 'completed', 'canceled'], example: 'inRoute' })
  status: 'inRoute' | 'completed' | 'canceled';

  @ApiProperty({
    type: [LocationPointDto],
    description: 'Array of GPS points recorded during the trip (appended on every update)',
    example: [
      { lat: 9.0331, lng: 38.7621 },
      { lat: 9.0350, lng: 38.7635 },
    ],
  })
  routePoints: LocationPointDto[];

  @ApiProperty({ type: LocationPointDto })
  lastLocation: LocationPointDto;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

// Wrapper for success response
export class UpdateTripResponseDataDto {
  @ApiProperty({ type: UpdatedTripDto })
  trip: UpdatedTripDto;
}









export class CompletedTripDto {
  @ApiProperty({ example: 'trip_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'drv_123' })
  driverId: string;

  @ApiProperty({ example: '+251911223344' })
  passengerPhoneNumber: string;

  @ApiProperty({ example: 'Bole Medhanealem' })
  pickupLocation: string;

  @ApiProperty({ example: 'Piassa, near St. George Church' })
  dropoffLocation: string;

  @ApiProperty({ example: '2025-04-05T10:30:00.000Z' })
  pickupAt: Date;

  @ApiProperty({ example: '2025-04-05T11:12:45.000Z' })
  dropoffAt: Date;

  @ApiProperty({ example: 425.75, description: 'Final fare in ETB' })
  fare: number;

  @ApiProperty({ example: 18.5, description: 'Total distance in kilometers' })
  distance: number;

  @ApiProperty({ example: 42, description: 'Trip duration in minutes' })
  duration: number;

  @ApiProperty({ enum: ['inRoute', 'done', 'canceled'], example: 'done' })
  status: 'done';

  @ApiProperty({
    type: [LocationPointDto],
    description: 'Complete GPS route including final dropoff point',
  })
  routePoints: LocationPointDto[];

  @ApiProperty({ type: LocationPointDto, description: 'Final passenger dropoff coordinates' })
  lastLocation: LocationPointDto;

  @ApiProperty()
  createdAt: Date;

  @ApiProperty()
  updatedAt: Date;
}

// Response wrapper
export class EndTripResponseDataDto {
  @ApiProperty({ type: CompletedTripDto })
  trip: CompletedTripDto;
}









class TripHistoryItemDto {
  @ApiProperty({ example: 'trip_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: '+251911223344' })
  passengerPhoneNumber: string;

  @ApiProperty({ example: 'Bole Medhanealem' })
  pickupLocation: string;

  @ApiProperty({ example: 'Piassa', description: 'Can be "N/A" if not set' })
  dropoffLocation: string;

  @ApiProperty({ example: 425.75, description: 'Final fare in ETB' })
  fare: number;

  @ApiProperty({ example: 18.5, description: 'Distance in kilometers' })
  distance: number;

  @ApiProperty({ example: 42, description: 'Duration in minutes' })
  duration: number;

  @ApiProperty({ example: 'Apr 05, 2025 10:30 AM' })
  pickupTime: string;

  @ApiProperty({ example: 'Apr 05, 2025 11:12 AM', description: 'Can be "N/A" if not completed' })
  dropoffTime: string;

  @ApiProperty({ enum: ['inRoute', 'done', 'canceled'], example: 'done' })
  status: 'inRoute' | 'done' | 'canceled';
}

class TripHistoryPaginationDto {
  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 10 })
  limit: number;

  @ApiProperty({ example: 157 })
  totalTrips: number;

  @ApiProperty({ example: 16 })
  totalPages: number;
}

export class TripHistoryDataDto {
  @ApiProperty({ type: [TripHistoryItemDto] })
  data: TripHistoryItemDto[];

  @ApiProperty({ type: TripHistoryPaginationDto })
  pagination: TripHistoryPaginationDto;
}

export class TripHistoryResponseDataDto {
  @ApiProperty({ type: TripHistoryDataDto })
  history: TripHistoryDataDto;
}









///////////---------
// src/trips/responses/admin-trip-responses.dto.ts


class ActiveTripAdminDto {
  @ApiProperty({ example: 'trip_123' })
  id: string;

  @ApiProperty({ example: 'drv_456' })
  driverId: string;

  @ApiProperty({ example: '+251911223344' })
  passengerPhoneNumber: string;

  @ApiProperty({ example: '2025-04-05T10:30:00.000Z' })
  pickupAt: string;

  @ApiProperty({ example: 'Abebe Bekele' })
  fullName: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ type: LocationPointDto })
  lastLocation: LocationPointDto;

  @ApiProperty({ example: 2.4, description: 'Distance from center (km)' })
  distance: number;
}

class ActiveTripsAdminPaginationDto {
  @ApiProperty({ example: 47 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 3 })
  totalPages: number;
}

export class ActiveTripsAdminResponseDataDto {
  @ApiProperty({ type: [ActiveTripAdminDto] })
  trips: ActiveTripAdminDto[];

  @ApiProperty({ type: ActiveTripsAdminPaginationDto })
  pagination: ActiveTripsAdminPaginationDto;
}








// src/trips/responses/admin-trip-history.dto.ts

export class TripHistoryAdminItemDto {
  @ApiProperty({ example: 'Abebe Bekele' })
  fullName: string;

  @ApiProperty({ example: '+251911223344' })
  passengerPhoneNumber: string;

  @ApiProperty({ example: 425.75 })
  fare: number;

  @ApiProperty({ example: 18.5 })
  distance: number;

  @ApiProperty({ example: 42, description: 'Duration in minutes' })
  duration: number;

  @ApiProperty({ example: 'Bole Medhanealem' })
  pickupLocation: string;

  @ApiProperty({ example: '2025-04-05T10:30:00.000Z' })
  pickupAt: string;

  @ApiProperty({ example: 'Piassa', nullable: true })
  dropoffLocation: string | null;

  @ApiProperty({ example: '2025-04-05T11:12:00.000Z', nullable: true })
  dropoffAt: string | null;
}

class PaginationDto {
  @ApiProperty({ example: 2847 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 20 })
  limit: number;

  @ApiProperty({ example: 143 })
  totalPages: number;
}

export class TripHistoryAdminResponseDataDto {
  @ApiProperty({ type: [TripHistoryAdminItemDto] })
  trips: TripHistoryAdminItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}










// src/trips/responses/trip-detail-admin.dto.ts


export class TripDetailAdminDto {
  @ApiProperty({ example: 'Abebe Bekele' })
  fullName: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ example: 'active' })
  status: string;

  @ApiProperty({ example: '+251977889900' })
  passengerPhoneNumber: string;

  @ApiProperty({ example: 425.75 })
  fare: number;

  @ApiProperty({ example: 18.5 })
  distance: number;

  @ApiProperty({ example: 42, description: 'Duration in minutes' })
  duration: number;

  @ApiProperty({ example: 'Bole Medhanealem' })
  pickupLocation: string;

  @ApiProperty({ example: 'Piassa', nullable: true })
  dropoffLocation: string | null;

  @ApiProperty({
    type: [LocationPointDto],
    description: 'Full GPS route from start to end',
  })
  routePoints: LocationPointDto[];

  @ApiProperty({ example: 'DL-12345-2020', description: 'From user-service' })
  driverLicenseNumber?: string;

  @ApiProperty({ example: '+251911998877', description: 'Emergency contact' })
  emergencyPhoneNumber?: string;

  @ApiProperty({ example: '2023-01-15T08:22:11.000Z', description: 'Driver account creation date' })
  createdAt?: string;
}

export class TripDetailAdminResponseDataDto {
  @ApiProperty({ type: TripDetailAdminDto })
  trip: TripDetailAdminDto;
}







export class ExportTripHistoryResponseDataDto {
  @ApiProperty({
    example: 'https://macha-taxi.s3.amazonaws.com/trip-history/2025-04-01_2025-04-07_1734567890.csv',
    description: 'Presigned URL to download the CSV file (valid for 1 hour)',
  })
  url: string;

  @ApiProperty({
    example: 2847,
    description: 'Number of trips included in the export',
  })
  totalTrips: number;

  @ApiProperty({
    example: '2025-04-01 to 2025-04-07',
    description: 'Human-readable date range',
  })
  dateRange: string;
}










export class DriverTripItemDto {
  @ApiProperty({ example: 'trip_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: '+251911223344' })
  passengerPhoneNumber: string;

  @ApiProperty({ example: 425.75 })
  fare: number;

  @ApiProperty({ example: 18.5 })
  distance: number;

  @ApiProperty({ example: 42 })
  duration: number;

  @ApiProperty({ example: 'Bole Medhanealem' })
  pickupLocation: string;

  @ApiProperty({ example: '2025-04-05T10:30:00.000Z' })
  pickupAt: string;

  @ApiProperty({ example: 'Piassa', nullable: true })
  dropoffLocation: string | null;

  @ApiProperty({ example: '2025-04-05T11:12:00.000Z', nullable: true })
  dropoffAt: string | null;

  @ApiProperty({ enum: ['inRoute', 'done', 'canceled'] })
  status: string;
}

export class DriverTripsResponseDataDto {
  @ApiProperty({ type: [DriverTripItemDto] })
  trips: DriverTripItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}










// src/trips/responses/passenger-trips.dto.ts

export class PassengerTripItemDto {
  @ApiProperty({ example: 'trip_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ enum: ['inRoute', 'done', 'canceled'], example: 'done' })
  status: string;

  @ApiProperty({ example: 'Abebe Bekele', nullable: true })
  driverName: string | null;

  @ApiProperty({ example: 425.75 })
  fare: number | null;

  @ApiProperty({ example: 18.5 })
  distance: number | null;

  @ApiProperty({ example: 42 })
  duration: number | null;

  @ApiProperty({ example: 'Bole Medhanealem' })
  pickupLocation: string;

  @ApiProperty({ example: 'Piassa', nullable: true })
  dropoffLocation: string | null;

  @ApiProperty({ example: '2025-04-05T10:30:00.000Z' })
  pickupAt: string;

  @ApiProperty({ example: '2025-04-05T11:12:00.000Z', nullable: true })
  dropoffAt: string | null;

  @ApiProperty({ type: [LocationPointDto], nullable: true })
  routePoints: LocationPointDto[] | null;

  @ApiProperty({ type: LocationPointDto, nullable: true })
  lastLocation: LocationPointDto | null;
}


export class PassengerTripsResponseDataDto {
  @ApiProperty({ type: [PassengerTripItemDto] })
  trips: PassengerTripItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination: PaginationDto;
}