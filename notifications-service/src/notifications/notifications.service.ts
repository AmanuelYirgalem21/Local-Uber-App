import { Injectable,Inject, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
import { FirebaseService } from 'src/common/utilities/firebase.service';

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


async getAllNotifications(params: {
  type?: 'general' | 'targeted' | 'all';
  search?: string;
  page?: number;
  limit?: number;
}) {
  const { type, search, page = 1, limit = 10 } = params;
  const offset = (page - 1) * limit;

  const where: any = {};

  // Filter by type
  if (type && type !== 'all') {
    where.type = type;
  }

  // Search by title
  if (search) {
    where.title = { contains: search, mode: 'insensitive' };
  }

  const [notifications, total] = await Promise.all([
    this.prisma.notification.findMany({
      where,
      orderBy: { createdAt: 'desc' },
      skip: offset,
      take: limit,
      select: {
        type: true,
        title: true,
        createdAt: true,
        updatedAt: true,
      },
    }),
    this.prisma.notification.count({ where }),
  ]);

  return {
    total,
    page,
    totalPages: Math.ceil(total / limit),
    notifications,
  };
}


async getNotificationById(id: string) {
  const notification = await this.prisma.notification.findUnique({
    where: { id },
    select: {
      type: true,
      title: true,
      content: true,
      driverIds: true,
      deletedDriverIds: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!notification) {
    throw new NotFoundException('Notification not found');
  }

  return notification;
}







async getTargetedNotificationDrivers(
  notificationId: string,
  search?: string,
  page = 1,
  limit = 10,
) {
  // Fetch the notification
  const notification = await this.prisma.notification.findUnique({
    where: { id: notificationId },
    select: { type: true, driverIds: true },
  });

  if (!notification) {
    throw new NotFoundException('Notification not found');
  }

  if (notification.type !== 'targeted') {
    throw new BadRequestException('Notification is not targeted');
  }

  // Parse driverIds JSON
// Ensure driverIds is an array of strings
  let driverIds: string[] = [];

  if (Array.isArray(notification.driverIds)) {
    driverIds = notification.driverIds.filter((id): id is string => typeof id === 'string');
  }


  const offset = (page - 1) * limit;

  // Build search filter
  const where: any = { id: { in: driverIds } };
  if (search) {
    where.OR = [
      { phoneNumber: { contains: search } },
      { fullName: { contains: search } },
    ];
  }

  const [drivers, total] = await Promise.all([
    this.prisma.driverCopy.findMany({
      where,
      skip: offset,
      take: limit,
      select: {
        id: true,
        driverId: true,
        phoneNumber: true,
        fullName: true,
        status: true,
      },
    }),
    this.prisma.driverCopy.count({ where }),
  ]);

  return {
    total,
    page,
    totalPages: Math.ceil(total / limit),
    drivers,
  };
}





async deleteNotificationAdmin(id: string) {
  // Check if notification exists
  const notification = await this.prisma.notification.findUnique({
    where: { id },
  });

  if (!notification) {
    throw new NotFoundException('Notification not found');
  }

  // Delete the notification
  await this.prisma.notification.delete({
    where: { id },
  });

  return {
    ok: true,
    message: 'Notification deleted successfully',
  };
}





// async createNotification(body: {
//   title: string;
//   summery: string;
//   content: string;
//   type: 'general' | 'targeted';
//   driverIds?: string[]; // required if targeted
// }) {
//   const { title, summery, content, type, driverIds } = body;

//   if (!title || !summery || !content || !type) {
//     throw new BadRequestException('Missing required fields');
//   }

//   if (type === 'targeted' && (!driverIds || !Array.isArray(driverIds) || driverIds.length === 0)) {
//     throw new BadRequestException('Driver IDs are required for targeted notifications');
//   }

//   const notification = await this.prisma.notification.create({
//     data: {
//       title,
//       summery,
//       content,
//       type,
//       driverIds: type === 'targeted' ? driverIds : null,
//       deletedDriverIds: type === 'general' ? [] : null,
//     },
//   });

//   return {
//     ok: true,
//     message: 'Notification created successfully',
//     notification,
//   };
// }




async createNotification(body: {
  title: string;
  summery: string;
  content: string;
  type: 'general' | 'targeted';
  driverIds?: string[];
}) {
  const { title, summery, content, type, driverIds } = body;

  if (!title || !summery || !content || !type) {
    throw new BadRequestException('Missing required fields');
  }

  if (type === 'targeted' && (!driverIds || driverIds.length === 0)) {
    throw new BadRequestException('Driver IDs are required for targeted notifications');
  }

  // Create notification record
  const notification = await this.prisma.notification.create({
    data: {
      title,
      summery,
      content,
      type,
      driverIds: type === 'targeted' ? driverIds : [], // must be array, not null
      deletedDriverIds: type === 'general' ? [] : [], // must be array, not null
    },
  });

  // Prepare push payload
  const dataPayload: Record<string, string> = {
    title,
    summery,
    content,
    screen: 'notification', 
    notificationId: notification.id,
  };

  try {
    if (type === 'general') {
      // Send to topic 'all-drivers'
      await FirebaseService.sendToTopic('all-drivers', title, summery, dataPayload);
    } else if (type === 'targeted') {
      // Fetch drivers' deviceToken (note: singular)
      const drivers = await this.prisma.driverCopy.findMany({
        where: { driverId: { in: driverIds } },
        select: { deviceToken: true }, // fixed from deviceTokens
      });

      // Flatten all tokens
      const allTokens = drivers.flatMap(d => d.deviceToken || []);

      // Send push to all tokens
      await FirebaseService.sendToDevices(allTokens, title, summery, dataPayload);
    }
  } catch (error) {
    console.error('Failed to send push notification', error);
    // optional: continue without failing DB creation
  }

  return {
    ok: true,
    message: 'Notification created and push sent successfully',
    notification,
  };
}



// async createNotification(body: {
//   title: string;
//   summery: string;
//   content: string;
//   type: 'general' | 'targeted';
//   driverIds?: string[];
// }) {
//   const { title, summery, content, type, driverIds } = body;

//   if (!title || !summery || !content || !type) {
//     throw new BadRequestException('Missing required fields');
//   }

//   if (type === 'targeted' && (!driverIds || !Array.isArray(driverIds) || driverIds.length === 0)) {
//     throw new BadRequestException('Driver IDs are required for targeted notifications');
//   }

//   // Create notification record
//   const notification = await this.prisma.notification.create({
//     data: {
//       title,
//       summery,
//       content,
//       type,
//       driverIds: type === 'targeted' ? driverIds : null,
//       deletedDriverIds: type === 'general' ? [] : null,
//     },
//   });

//   // Prepare push payload
//   const dataPayload: Record<string, string> = {
//     title,
//     summery,
//     content,
//     screen: 'notification', // optional for app navigation
//     notificationId: notification.id,
//   };

//   try {
//     if (type === 'general') {
//       // Send to topic 'all-drivers'
//       await FirebaseService.sendToTopic('all-drivers', title, summery, dataPayload);
//     } else if (type === 'targeted') {
//       // Fetch drivers' deviceTokens
//       const drivers = await this.prisma.driverCopy.findMany({
//         where: { driverId: { in: driverIds } },
//         select: { deviceTokens: true },
//       });

//       // Flatten all tokens
//       const allTokens = drivers.flatMap(d => d.deviceTokens || []);

//       // Send push to all tokens
//       await FirebaseService.sendToDevices(allTokens, title, summery, dataPayload);
//     }
//   } catch (error) {
//     console.error('Failed to send push notification', error);
//     // optional: continue without failing DB creation
//   }

//   return {
//     ok: true,
//     message: 'Notification created and push sent successfully',
//     notification,
//   };
// }




}
