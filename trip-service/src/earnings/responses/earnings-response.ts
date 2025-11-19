import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// dto/driver-earnings-response.dto.ts

class DailyEarningDto {
  @ApiProperty({ example: 'Nov 18, 2025' })
  date!: string;

  @ApiProperty({ example: '1250.00 br.' })
  fare!: string;
}

class HourlyEarningDto {
  @ApiProperty({ example: '2:30 PM' })
  time!: string;

  @ApiProperty({ example: '380.00 br.' })
  fare!: string;
}

class PeriodDto {
  @ApiProperty({ example: 'Pagumē 10, 2018 EC' })
  start!: string;

  @ApiProperty({ example: 'Pagumē 15, 2018 EC' })
  end!: string;
}

export class DriverEarningsResponseDto {
  @ApiProperty({ example: '4820.00 br.' })
  totalEarnings!: string;

  @ApiProperty({ example: 18 })
  totalTrips!: number;

  @ApiProperty({ type: PeriodDto })
  period!: PeriodDto;

  @ApiProperty({
    oneOf: [
      { type: 'array', items: { $ref: '#/components/schemas/DailyEarningDto' } },
      { type: 'array', items: { $ref: '#/components/schemas/HourlyEarningDto' } },
    ],
  })
  summary!: DailyEarningDto[] | HourlyEarningDto[];

  @ApiProperty({ example: 'Earnings for the selected period', required: false })
  message?: string;
}



// dto/admin-driver-earnings-response.dto.ts

class TripSummaryDto {
  @ApiProperty({ example: 'trp_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: '+251911223344' })
  passengerPhoneNumber: string;

  @ApiProperty({ example: 380.5 })
  fare: number;

  @ApiProperty({ example: 8.4 })
  distance: number;

  @ApiProperty({ example: 18 })
  duration: number;

  @ApiProperty({ example: '2025-11-18T10:30:00.000Z' })
  pickupAt: string;

  @ApiProperty({ example: '2025-11-18T10:48:00.000Z' })
  dropoffAt: string;
}

class EarningsSummaryDto {
  @ApiProperty({ example: 12450.0, description: 'Last 7 days' })
  weekly: number;

  @ApiProperty({ example: 48200.0, description: 'Current Ethiopian month' })
  monthly: number;

  @ApiProperty({ example: 142300.0, description: 'Current Ethiopian quarter' })
  quarterly: number;

  @ApiProperty({ example: 512000.0, description: 'Current Ethiopian year' })
  annually: number;
}

export class AdminDriverEarningsResponseDto {
  @ApiProperty({ type: EarningsSummaryDto })
  earnings!: EarningsSummaryDto;

  @ApiProperty({ example: 342 })
  totalTrips!: number;

  @ApiProperty({ type: [TripSummaryDto] })
  recentTrips!: TripSummaryDto[];
}