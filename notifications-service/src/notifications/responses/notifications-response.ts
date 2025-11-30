import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';


class AppNotificationDto {
  @ApiProperty({ example: 'app_notif_123' })
  id: string;

  @ApiProperty({ example: 'App Update Available!' })
  title: string;

  @ApiProperty({ example: 'Version 2.5.0 is now live with better maps and faster matching.' })
  body: string;

  @ApiProperty({ example: '2025-03-29T09:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: null, nullable: true })
  imageUrl?: string | null;

  @ApiProperty({ example: 'https://play.google.com/store/apps/details?id=com.yourapp', nullable: true })
  actionUrl?: string | null;
}

export class DriverLatestAppNotificationResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: 'Fetched latest app notification successfully' })
  message!: string;

  @ApiProperty({ type: AppNotificationDto, nullable: true })
  notification!: AppNotificationDto | null;
}





class DriverNotificationItemDto {
  @ApiProperty({ example: 'not_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Bonus Alert!' })
  title: string;

  @ApiProperty({ example: 'Drive 10 rides today and earn extra 500 birr!' })
  body: string;

  @ApiProperty({ enum: ['general', 'targeted'] })
  type: 'general' | 'targeted';

  @ApiProperty({ example: '2025-03-28T08:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: null, nullable: true })
  imageUrl?: string | null;

  @ApiProperty({ example: null, nullable: true })
  actionUrl?: string | null;
}

export class DriverNotificationsResponseDto {
  @ApiProperty({ type: [DriverNotificationItemDto] })
  notifications!: DriverNotificationItemDto[];

  @ApiProperty({ example: 8 })
  total!: number;
}





export class DriverDeleteNotificationResponseDto {
  @ApiProperty({ example: true })
  success!: boolean;

  @ApiProperty({ example: 'Notification deleted successfully' })
  message!: string;
}









export class AdminNotificationDetailResponseDto {
  @ApiProperty({ example: 'not_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id!: string;

  @ApiProperty({ enum: ['general', 'targeted'] })
  type!: 'general' | 'targeted';

  @ApiProperty({ example: 'Weekend Bonus Active!' })
  title!: string;

  @ApiProperty({ example: 'Earn 300 birr extra for every 10 rides this weekend!' })
  content!: string;

  @ApiProperty({ type: [String], description: 'Only used when type = targeted', example: ['drv_123', 'drv_456'] })
  driverIds!: string[];

  @ApiProperty({ type: [String], description: 'Drivers who dismissed general notification', example: ['drv_789'] })
  deletedDriverIds!: string[];

  @ApiProperty({ example: '2025-03-29T08:00:00.000Z' })
  createdAt!: string;

  @ApiProperty({ example: '2025-03-29T08:15:00.000Z' })
  updatedAt!: string;
}






export class AdminNotificationItemDto {
  @ApiProperty({ example: 'not_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ enum: ['general', 'targeted'] })
  type: 'general' | 'targeted';

  @ApiProperty({ example: 'Weekend Bonus Active!' })
  title: string;

  @ApiProperty({ example: '2025-03-29T08:00:00.000Z' })
  createdAt: string;

  @ApiProperty({ example: '2025-03-29T08:15:00.000Z' })
  updatedAt: string;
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

export class AdminNotificationsListResponseDto {
  @ApiProperty({ type: [AdminNotificationItemDto] })
  notifications!: AdminNotificationItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination!: PaginationDto;
}





export class TargetedDriverItemDto {
  @ApiProperty({ example: 'drv_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'DRV-2025-00123' })
  driverId: string;

  @ApiProperty({ example: '+251911223344' })
  phoneNumber: string;

  @ApiProperty({ example: 'Abebe Kebede' })
  fullName: string;

  @ApiProperty({ enum: ['active', 'inactive', 'blocked'], example: 'active' })
  status: string;
}



export class AdminTargetedDriversResponseDto {
  @ApiProperty({ type: [TargetedDriverItemDto] })
  drivers!: TargetedDriverItemDto[];

  @ApiProperty({ type: PaginationDto })
  pagination!: PaginationDto;
}


export class AdminDeleteNotificationResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Notification deleted successfully' })
  message!: string;
}



class CreatedNotificationDto {
  @ApiProperty({ example: 'not_3fa85f64-5717-4562-b3fc-2c963f66afa6' })
  id: string;

  @ApiProperty({ example: 'Weekend Bonus Alert!' })
  title: string;

  @ApiProperty({ example: 'Earn extra 500 birr this weekend!' })
  summery: string;

  @ApiProperty({ example: 'Complete 15 rides...' })
  content: string;

  @ApiProperty({ enum: ['general', 'targeted'] })
  type: 'general' | 'targeted';

  @ApiProperty({ example: '2025-03-30T10:00:00.000Z' })
  createdAt: string;
}

export class AdminCreateNotificationResponseDto {
  @ApiProperty({ example: true })
  ok!: boolean;

  @ApiProperty({ example: 'Notification created and push sent successfully' })
  message!: string;

  @ApiProperty({ type: CreatedNotificationDto })
  notification!: CreatedNotificationDto;
}