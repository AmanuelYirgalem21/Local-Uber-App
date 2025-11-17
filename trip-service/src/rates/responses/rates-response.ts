import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

// src/rates/responses/rates-response.dto.ts

export class RateDto {
  @ApiProperty({ example: 'rate_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ enum: ['day', 'night', 'peak', 'weekend'], example: 'day' })
  type: 'day' | 'night' | 'peak' | 'weekend';

  @ApiProperty({ example: '06:00:00', description: 'HH:mm:ss in EAT (UTC+3)' })
  startTime: string;

  @ApiProperty({ example: '18:00:00', description: 'HH:mm:ss in EAT (UTC+3)' })
  endTime: string;

  @ApiProperty({ example: 50.0, description: 'Minimum fare in ETB' })
  minimumFare: number;

  @ApiProperty({ example: 500.0, description: 'Maximum fare cap in ETB' })
  maximumFare: number;

  @ApiProperty({ example: 40.0, description: 'Flag-down fee in ETB' })
  flagDownFee: number;

  @ApiProperty({ example: 12.5, description: 'Per kilometer fee in ETB' })
  perKmFee: number;

  @ApiProperty({ example: 2.0, description: 'Per minute fee in ETB' })
  perMinFee: number;

  @ApiProperty({ example: '2025-01-01T00:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-11-17T05:25:00.000Z' })
  updatedAt: string;
}

export class GetRatesResponseDataDto {
  @ApiProperty({ type: [RateDto] })
  rates: RateDto[];

  @ApiProperty({ example: '2025-11-17T05:25:00.000Z', description: 'Current time in UTC' })
  currentTimeUTC: string;

  @ApiProperty({ example: '2025-11-17T08:25:00+03:00', description: 'Current time in EAT' })
  currentTimeEAT: string;

  @ApiProperty({ example: 'day', description: 'Active rate type right now' })
  activeRateType: string | null;
}











// src/rates/responses/update-rate-response.dto.ts

export class UpdatedRateDto {
  @ApiProperty({ example: 'rate_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ enum: ['regular', 'night', 'peak', 'weekend'], example: 'night' })
  type: string;

  @ApiProperty({ example: '18:00:00' })
  startTime: string;

  @ApiProperty({ example: '06:00:00' })
  endTime: string;

  @ApiProperty({ example: 60.0 })
  minimumFare: number;

  @ApiProperty({ example: 600.0 })
  maximumFare: number;

  @ApiProperty({ example: 50.0 })
  flagDownFee: number;

  @ApiProperty({ example: 15.0 })
  perKmFee: number;

  @ApiProperty({ example: 2.5 })
  perMinFee: number;

  @ApiProperty({ example: '2025-11-17T05:28:00.000Z' })
  updatedAt: string;
}

export class UpdateRateResponseDataDto {
  @ApiProperty({ type: UpdatedRateDto })
  rate: UpdatedRateDto;

  @ApiProperty({ example: true, description: 'Whether the opposite rate (regular/night) was auto-updated' })
  oppositeRateSynced: boolean;
}





export class HolidaySyncResultDto {
  @ApiProperty({ example: 2025 })
  year: number;

  @ApiProperty({ example: 14 })
  totalFetched: number;

  @ApiProperty({ example: 8 })
  created: number;

  @ApiProperty({ example: 6 })
  updated: number;

  @ApiProperty({ example: 'Meskel' })
  sampleHolidays: string[];
}

export class FetchHolidaysResponseDataDto {
  @ApiProperty({ type: HolidaySyncResultDto })
  sync: HolidaySyncResultDto;
}




// src/holidays/responses/holiday-response.dto.ts

export class HolidayDto {
  @ApiProperty({ example: 'holi_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: '2025-09-27', description: 'Date in YYYY-MM-DD (Gregorian)' })
  date: string;

  @ApiProperty({ example: 'Meskel (Finding of the True Cross)' })
  name: string;

  @ApiProperty({ example: 2025 })
  year: number;

  @ApiProperty({ example: true, description: 'Is this holiday in the current year?' })
  isCurrentYear: boolean;

  @ApiProperty({ example: false, description: 'Is today this holiday? (EAT)' })
  isToday: boolean;

  @ApiProperty({ example: '2025-09-27T00:00:00.000+03:00', description: 'Date in EAT (UTC+3)' })
  dateEAT: string;
}

export class GetHolidaysResponseDataDto {
  @ApiProperty({ type: [HolidayDto] })
  holidays: HolidayDto[];

  @ApiProperty({ example: 2025 })
  currentYear: number;

  @ApiProperty({ example: '2025-11-17T10:24:00+03:00', description: 'Current time in EAT' })
  currentTimeEAT: string;

  @ApiProperty({ example: 14 })
  totalHolidays: number;

  @ApiProperty({ example: 3, description: 'Upcoming holidays in next 30 days' })
  upcomingSoon: number;
}








export class CustomHolidayDto {
  @ApiProperty({ example: 'holi_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: '2025-12-25' })
  date: string;

  @ApiProperty({ example: 'Company Anniversary' })
  name: string;

  @ApiProperty({ example: 2025 })
  year: number;

  @ApiProperty({ example: '2025-12-25T00:00:00.000+03:00' })
  dateEAT: string;

  @ApiProperty({ example: true })
  isCustom: true;
}

export class CreateCustomHolidayResponseDataDto {
  @ApiProperty({ type: CustomHolidayDto })
  holiday: CustomHolidayDto;
}










// src/holidays/responses/delete-holiday-response.dto.ts

export class DeletedHolidayDto {
  @ApiProperty({ example: 'holi_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: '2025-12-25' })
  date: string;

  @ApiProperty({ example: 'Company Anniversary' })
  name: string;

  @ApiProperty({ example: '2025-11-17T07:45:00.000Z' })
  deletedAt: string;
}

export class DeleteHolidayResponseDataDto {
  @ApiProperty({ type: DeletedHolidayDto })
  holiday: DeletedHolidayDto;
}