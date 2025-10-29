import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';


@Injectable()
export class TripsService {
    constructor(private prisma: PrismaService) {}
    
    
    async getTodaySummary(driverId: string) {
        
        const start = startOfToday();
        const end = endOfToday();

    const summary = await this.prisma.trips.aggregate({
      where: {
        driverId,
        pickupAt: {
          gte: start,
          lte: end,
        },
      },
      _count: { id: true },
      _sum: {
        distance: true,
        fare: true,
      },
    });

    return {
      totalTrips: summary._count.id,
      totalDistance: summary._sum.distance ?? 0,
      totalEarnings: summary._sum.fare ?? 0,
    };
  }

}
