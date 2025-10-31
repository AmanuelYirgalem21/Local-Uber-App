import { Injectable, Logger } from '@nestjs/common';
import { Cron } from '@nestjs/schedule';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

@Injectable()
export class TripCleanupService {
  private readonly logger = new Logger(TripCleanupService.name);
  private readonly googleApiKey: string;

  constructor(private readonly prisma: PrismaService) {
    if (!process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY) {
      throw new Error('Google Maps API key is missing in environment variables');
    }
    this.googleApiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
  }

  @Cron('*/5 * * * *') 
  async endLongOrExpensiveTrips() {
    const now = new Date();
    const sixHoursAgo = new Date(now.getTime() - 6 * 3600000);

    const tripsToTerminate = await this.prisma.trips.findMany({
      where: {
        status: 'inRoute',
        OR: [
          { pickupAt: { lte: sixHoursAgo } },
          { fare: { gte: 2000 } },
        ],
      },
    });

    for (const trip of tripsToTerminate) {
        let dropoffLocation: string | null = null;
        let dropoffAt = now;
        
        
    const routePoints = Array.isArray(trip.routePoints) ? trip.routePoints : [];
      if (routePoints.length > 0) {
        const lastPoint = routePoints[routePoints.length - 1] as any; 
        dropoffAt = new Date(lastPoint.timestamp);

        try {
          const latlng = `${lastPoint.lat},${lastPoint.lng}`;
          const url = `https://maps.googleapis.com/maps/api/geocode/json?latlng=${latlng}&key=${this.googleApiKey}`;
          const response = await axios.get(url);

          if (response.data.results && response.data.results.length > 0) {
            dropoffLocation = response.data.results[0].formatted_address;
          } else {
            dropoffLocation = latlng; 
          }
        } catch (error) {
          console.error('Error fetching location from Google Maps:', error.message);
          dropoffLocation = `${lastPoint.lat},${lastPoint.lng}`; 
        }
      }

      await this.prisma.trips.update({
        where: { id: trip.id },
        data: {
          status: 'done',
          dropoffLocation,
          dropoffAt,
        },
      });

      this.logger.log(`Trip ${trip.id} ended. Dropoff: ${dropoffLocation}, At: ${dropoffAt}`);
    }
  }
}
