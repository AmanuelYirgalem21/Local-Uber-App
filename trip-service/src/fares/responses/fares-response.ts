import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class CurrentFareResponseDto {
  @ApiProperty({ example: 'regular' })
  type!: 'regular' | 'night' | 'holiday';

  @ApiProperty({ example: 45.0, description: 'Base fare in ETB' })
  baseFare!: number;

  @ApiProperty({ example: 12.5, description: 'Price per km in ETB' })
  perKm!: number;

  @ApiProperty({ example: 1.8, description: 'Price per minute in ETB' })
  perMinute!: number;

  @ApiProperty({ example: 50.0, description: 'Minimum fare in ETB' })
  minimumFare!: number;

  @ApiProperty({ example: '22:00:00', nullable: true })
  startTime?: string | null;

  @ApiProperty({ example: '06:00:00', nullable: true })
  endTime?: string | null;

  @ApiProperty({ example: '2025-11-18T10:30:00.000Z' })
  fetchedAt!: string;
}