import { ApiProperty } from '@nestjs/swagger';

export class BaseSuccessResponse<T = any> {
  @ApiProperty({ example: 'success' })
  status: string;

  @ApiProperty({ example: 'Action completed successfully', nullable: true })
  message: string | null;

  @ApiProperty({ nullable: true })
  data?: T | null;
}
