import { Controller, Body, Patch, UseGuards, Request, Delete, Get, Query, Post, Param } from '@nestjs/common';
import { NotificationsService } from './notifications.service';
import { ZodValidationPipe } from 'src/common/pipes/zod-validation.pipe';
import { z } from 'zod';
import { JwtAuthGuard } from 'src/common/guards/jwt-auth.guard';
import { StatusGuard } from 'src/common/guards/status.guard';
import { Status } from 'src/common/decorators/status.decorator';


@Controller('notifications')
export class NotificationsController {
      constructor(private readonly notificationsService: NotificationsService) {}


  @Get('latest-app')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async getLatestNotification() {
    return this.notificationsService.getLatestNotification();
  }

  @Get()
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async getDriverNotifications(@Request() request) {
    const driverId = request.user.id;
    return this.notificationsService.getDriverNotifications(driverId);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, StatusGuard)
  @Status('active')
  async deleteNotification(@Request() request, @Param('id') id: string) {
    const driverId = request.user.id;
    return this.notificationsService.deleteNotification(driverId, id);
  }


@Get('all')
async getNotifications(
  @Query('type') type?: 'general' | 'targeted' | 'all',
  @Query('search') search?: string,
  @Query('page') page = '1',
  @Query('limit') limit = '10',
) {
  return this.notificationsService.getAllNotifications({
    type,
    search,
    page: Number(page),
    limit: Number(limit),
  });
}

@Get(':id')
async getNotificationById(@Param('id') id: string) {
  return this.notificationsService.getNotificationById(id);
}



@Get(':id/targeted-drivers')
async getTargetedNotificationDrivers(
  @Param('id') notificationId: string,
  @Query('search') search?: string,
  @Query('page') page = '1',
  @Query('limit') limit = '10',
) {
  return this.notificationsService.getTargetedNotificationDrivers(
    notificationId,
    search,
    Number(page),
    Number(limit),
  );
}


@Delete('admin/:id')
async deleteNotificationAdmin(@Param('id') id: string) {
  return this.notificationsService.deleteNotificationAdmin(id);
}


@Post()
async createNotification(@Body() body: any) {
  return this.notificationsService.createNotification(body);
}
}
