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
}
