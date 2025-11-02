import { Injectable,Inject, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
@Injectable()
export class NotificationsService {
    constructor(private readonly prisma: PrismaService){}


    async getLatestNotification() {
        const latest = await this.prisma.appNotification.findFirst({
            orderBy: { createdAt: 'desc' },
        });
        
        if (!latest) {
            return { message: 'No app notifications available' };
        }
        return {
            message: 'Fetched latest app notification successfully',
            notification: latest,
        };
    }

      async getDriverNotifications(driverId: string) {
    const notifications = await this.prisma.notification.findMany({
      orderBy: { createdAt: 'desc' },
    });

    return notifications.filter((n) => {
      if (n.type === 'general') {
        const deletedList = (n.deletedDriverIds as string[]) || [];
        return !deletedList.includes(driverId);
      } else if (n.type === 'targeted') {
        const targetList = (n.driverIds as string[]) || [];
        return targetList.includes(driverId);
      }
      return false;
    });
  }




  

  async deleteNotification(driverId: string, notificationId: string) {
    const notification = await this.prisma.notification.findUnique({
      where: { id: notificationId },
    });

    if (!notification) throw new NotFoundException('Notification not found');

    if (notification.type === 'general') {
      const deleted = (notification.deletedDriverIds as string[]) || [];
      if (!deleted.includes(driverId)) deleted.push(driverId);

      await this.prisma.notification.update({
        where: { id: notificationId },
        data: { deletedDriverIds: deleted },
      });
    } else if (notification.type === 'targeted') {
      const targeted = (notification.driverIds as string[]) || [];
      const updated = targeted.filter((id) => id !== driverId);

      await this.prisma.notification.update({
        where: { id: notificationId },
        data: { driverIds: updated },
      });
    }

    return { message: 'Notification deleted successfully' };
  }
}
