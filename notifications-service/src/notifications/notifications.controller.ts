import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param, User } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';
import { ApiTags, ApiOperation, ApiBody, ApiResponse, ApiQuery, ApiParam, ApiConsumes } from '@nestjs/swagger';
import { ApiSuccessResponse } from 'src/common/swagger/decorators/api-success-response.decorator';
import { ApiErrorResponse } from 'src/common/swagger/decorators/api-error-response.decorator';
import { DriverLatestAppNotificationResponseDto, DriverDeleteNotificationResponseDto, DriverNotificationsResponseDto, AdminNotificationsListResponseDto, AdminNotificationDetailResponseDto, 
  AdminTargetedDriversResponseDto, AdminCreateNotificationResponseDto, AdminDeleteNotificationResponseDto
 } from './responses/notifications-response';
import { adminNotificationsQuerySchema, AdminNotificationsQueryDto, adminTargetedDriversQuerySchema, AdminTargetedDriversQueryDto, AdminCreateNotificationDto, adminCreateNotificationSchema } from './schemas/notification-profile-schema';









@Controller('notifications')
export class NotificationsController {
      constructor(private readonly notificationsService: NotificationsService) {}


  // @Get('latest-app')
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @Status('active')
  // async getLatestNotification() {
  //   return this.notificationsService.getLatestNotification();
  // }


@Get('latest-app')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'Driver: Get latest global app notification',
  description: 'Returns the most recent app-wide notification (visible to all active drivers).',
})
@ApiSuccessResponse('Latest notification fetched successfully', DriverLatestAppNotificationResponseDto)
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Account not active')

async getLatestNotification() {
  return this.notificationsService.getLatestNotification();
}



  // @Get()
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @Status('active')
  // async getDriverNotifications(@Request() request) {
  //   const driverId = request.user.id;
  //   return this.notificationsService.getDriverNotifications(driverId);
  // }


@Get()
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'Driver: Get my notifications',
  description: 'Returns all general and targeted notifications visible to the authenticated driver.',
})
@ApiSuccessResponse('Notifications fetched successfully', DriverNotificationsResponseDto)
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Account not active')

async getDriverNotifications(@User('id') driverId: string) {
  return this.notificationsService.getDriverNotifications(driverId);
}




  // @Delete(':id')
  // @UseGuards(JwtAuthGuard, StatusGuard)
  // @Status('active')
  // async deleteNotification(@Request() request, @Param('id') id: string) {
  //   const driverId = request.user.id;
  //   return this.notificationsService.deleteNotification(driverId, id);
  // }


  
@Delete(':id')
@UseGuards(JwtAuthGuard, StatusGuard)
@Status('active')
@ApiOperation({
  summary: 'Driver: Delete (hide) a notification',
  description: 'Removes a notification from the authenticated driver\'s list (soft delete). Works for both general and targeted notifications.',
})
@ApiParam({
  name: 'id',
  type: String,
  description: 'Notification ID',
  example: 'not_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})

@ApiSuccessResponse('Notification deleted successfully', DriverDeleteNotificationResponseDto)
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Account not active')
@ApiErrorResponse(404, 'Notification not found')

async deleteNotification(
  @User('id') driverId: string,
  @Param('id') notificationId: string,
) {
  return this.notificationsService.deleteNotification(driverId, notificationId);
}





// @Get('all')
// async getNotifications(
//   @Query('type') type?: 'general' | 'targeted' | 'all',
//   @Query('search') search?: string,
//   @Query('page') page = '1',
//   @Query('limit') limit = '10',
// ) {
//   return this.notificationsService.getAllNotifications({
//     type,
//     search,
//     page: Number(page),
//     limit: Number(limit),
//   });
// }



@Get('all')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: List all notifications',
  description: 'Fetch paginated list of general/targeted notifications with filtering and search.',
})
@ApiQuery({
  name: 'type',
  required: false,
  enum: ['all', 'general', 'targeted'],
  default: 'all',
  example: 'general',
})
@ApiQuery({
  name: 'search',
  required: false,
  type: String,
  description: 'Search in notification title (case-insensitive)',
  example: 'bonus',
})
@ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, default: 1, example: 1 })
@ApiQuery({ name: 'limit', required: false, type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })

@ApiSuccessResponse('Notifications fetched successfully', AdminNotificationsListResponseDto)
@ApiErrorResponse(400, 'Invalid query parameters')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')

async getNotifications(
  @Query(new ZodValidationPipe(adminNotificationsQuerySchema))
  query: AdminNotificationsQueryDto,
) {
  return this.notificationsService.getAllNotifications(query);
}







// @Get(':id')
// async getNotificationById(@Param('id') id: string) {
//   return this.notificationsService.getNotificationById(id);
// }

@Get(':id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Get notification by ID',
  description: 'Fetch a single notification (general or targeted) with full details including driver lists.',
})
@ApiParam({
  name: 'id',
  type: String,
  description: 'Notification ID',
  example: 'not_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})

@ApiSuccessResponse('Notification fetched successfully', AdminNotificationDetailResponseDto)
@ApiErrorResponse(400, 'Invalid notification ID')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')
@ApiErrorResponse(404, 'Notification not found')

async getNotificationById(@Param('id') id: string) {
  return this.notificationsService.getNotificationById(id);
}



// @Get(':id/targeted-drivers')
// async getTargetedNotificationDrivers(
//   @Param('id') notificationId: string,
//   @Query('search') search?: string,
//   @Query('page') page = '1',
//   @Query('limit') limit = '10',
// ) {
//   return this.notificationsService.getTargetedNotificationDrivers(
//     notificationId,
//     search,
//     Number(page),
//     Number(limit),
//   );
// }



@Get(':id/targeted-drivers')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: List drivers targeted by a notification',
  description: 'Returns paginated list of drivers who received a targeted notification.',
})
@ApiParam({
  name: 'id',
  type: String,
  description: 'Notification ID',
  example: 'not_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})
@ApiQuery({
  name: 'search',
  required: false,
  type: String,
  description: 'Search by driver name or phone number',
  example: 'Abebe',
})
@ApiQuery({ name: 'page', required: false, type: Number, minimum: 1, default: 1, example: 1 })
@ApiQuery({ name: 'limit', required: false, type: Number, minimum: 1, maximum: 100, default: 10, example: 10 })

@ApiSuccessResponse('Targeted drivers fetched successfully', AdminTargetedDriversResponseDto)
@ApiErrorResponse(400, 'Notification is not targeted')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')
@ApiErrorResponse(404, 'Notification not found')

async getTargetedNotificationDrivers(
  @Param('id') notificationId: string,
  @Query(new ZodValidationPipe(adminTargetedDriversQuerySchema))
  query: AdminTargetedDriversQueryDto,
) {
  return this.notificationsService.getTargetedNotificationDrivers(
    notificationId,
    query.search,
    query.page,
    query.limit,
  );
}





// @Delete('admin/:id')
// async deleteNotificationAdmin(@Param('id') id: string) {
//   return this.notificationsService.deleteNotificationAdmin(id);
// }


@Delete('admin/:id')
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Permanently delete a notification',
  description: 'Hard-deletes a notification (general or targeted). Cannot be undone.',
})
@ApiParam({
  name: 'id',
  type: String,
  description: 'Notification ID',
  example: 'not_3fa85f64-5717-4562-b3fc-2c963f66afa6',
})

@ApiSuccessResponse('Notification deleted successfully', AdminDeleteNotificationResponseDto)
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')
@ApiErrorResponse(404, 'Notification not found')

async deleteNotificationAdmin(@Param('id') id: string) {
  return this.notificationsService.deleteNotificationAdmin(id);
}






// @Post()
// async createNotification(@Body() body: any) {
//   return this.notificationsService.createNotification(body);
// }

@Post()
@UseGuards(JwtAuthGuard)
@ApiOperation({
  summary: 'Admin: Create a new notification',
  description: 'Creates a general or targeted notification and sends push via Firebase.',
})
@ApiBody({ type: AdminCreateNotificationDto })

@ApiSuccessResponse('Notification created and sent successfully', AdminCreateNotificationResponseDto)
@ApiErrorResponse(400, 'Missing required fields / Invalid driver IDs')
@ApiErrorResponse(401, 'Unauthorized')
@ApiErrorResponse(403, 'Forbidden - Admin access required')

async createNotification(
  @Body(new ZodValidationPipe(adminCreateNotificationSchema))
  body: AdminCreateNotificationDto,
) {
  return this.notificationsService.createNotification(body);
}
}
