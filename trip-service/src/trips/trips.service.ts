import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';


@Injectable()
export class TripsService {
    constructor(private prisma: PrismaService) {}
    
    
  //   async getTodaySummary(driverId: string) {
        
  //       const start = startOfToday();
  //       const end = endOfToday();

  //   const summary = await this.prisma.trips.aggregate({
  //     where: {
  //       driverId,
  //       pickupAt: {
  //         gte: start,
  //         lte: end,
  //       },
  //     },
  //     _count: { id: true },
  //     _sum: {
  //       distance: true,
  //       fare: true,
  //     },
  //   });

  //   return {
  //     totalTrips: summary._count.id,
  //     totalDistance: summary._sum.distance ?? 0,
  //     totalEarnings: summary._sum.fare ?? 0,
  //   };
  // }



  //   receiveHi(message: string) {
  //   console.log('TripService received:', message);
  //   return 'Message received successfully!';
  // }

  async createOrUpdateDriver(driver: any) {
    const { driverId, deviceId, phoneNumber, fullName, photo, status, state } = driver;

    const result = await this.prisma.driverCopy.upsert({
      where: {
        driverId_deviceId: {
          driverId,
          deviceId,
        },
      },
      update: {
        phoneNumber,
        fullName,
        photo,
        state,
      },
      create: {
        driverId,
        deviceId,
        phoneNumber,
        fullName,
        photo,
        state,
      },
    });

    return result;
  }



   async checkDriverTrip(driverId: string) {
    const trips = await this.prisma.trips.findMany({
      where: {
        driverId,
        status: 'inRoute', 
      },
    });

    return trips; 
  }

  async handleDriverStateChanged(payload: any) {
    console.log('Driver state changed event:', payload);

  }
}
