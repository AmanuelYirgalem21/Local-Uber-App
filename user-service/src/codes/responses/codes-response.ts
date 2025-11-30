import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';

export class AdminActivationCodeItemDto {
  @ApiProperty({ example: 'act_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'ACT849201' })
  code: string;

  @ApiProperty({ enum: ['active', 'used', 'expired'] })
  status: 'active' | 'used' | 'expired';

  @ApiProperty({ example: 'Abebe Kebede' })
  name: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ enum: ['sms', 'app', 'manual'], example: 'sms' })
  channel: string;

  @ApiProperty({ example: '2025-03-20T08:30:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-03-27T08:30:00.000Z' })
  expiresAt: string;
}

class PaginationDto {
  @ApiProperty({ example: 156 })
  total: number;

  @ApiProperty({ example: 1 })
  page: number;

  @ApiProperty({ example: 16 })
  totalPages: number;

  @ApiProperty({ example: 10 })
  limit: number;
}

export class AdminActivationCodesResponseDto {
  @ApiProperty({ type: [AdminActivationCodeItemDto] })
  codes!: AdminActivationCodeItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination!: PaginationDto;
}




export class AdminExportActivationCodesResponseDto {
  @ApiProperty({
    example: 'https://your-bucket.s3.amazonaws.com/exports/activation-codes-2025-03-28T12-30-45.csv?X-Amz-Signature=...',
    description: 'Temporary signed URL to download the CSV file (valid for ~1 hour)',
  })
  url!: string;
}




export class AdminReactivateCodeResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Activation code reactivated successfully.' })
  message!: string;

  @ApiProperty({ example: 'ACT849201' })
  code!: string;

  @ApiProperty({ example: '2025-04-05T10:30:00.000Z' })
  expiresAt!: string;
}





export class AdminVerificationCodeItemDto {
  @ApiProperty({ example: 'vfc_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ example: '483920' })
  code: string;

  @ApiProperty({ example: 'driver-app', description: 'Who or what issued the code' })
  issuedBy: string;

  @ApiProperty({ example: '2025-03-28T12:45:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-03-28T12:55:00.000Z' })
  expiresAt: string;
}


export class AdminVerificationCodesResponseDto {
  @ApiProperty({ type: [AdminVerificationCodeItemDto] })
  codes!: AdminVerificationCodeItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination!: PaginationDto;
}





export class AdminGenerateVerificationCodeResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Verification code generated successfully.' })
  message!: string;

  @ApiProperty({ example: '7284' })
  code!: string;

  @ApiProperty({ example: '2025-03-28T13:05:00.000Z' })
  expiresAt!: string;

  @ApiProperty({ example: 'vfc_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id!: string;
}