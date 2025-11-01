import { Injectable, ForbiddenException, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { firstValueFrom } from 'rxjs';
import { ClientProxy } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import dayjs from 'dayjs';



@Injectable()
export class TripsService {
  
  private readonly googleApiKey: string;

    constructor(
      @Inject('USER_SERVICE') private userClient: ClientProxy,
      private prisma: PrismaService,
      private readonly configService: ConfigService) {
        const key = this.configService.get<string>('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY');
        if (!key) {
          throw new Error('Google Maps API key is missing in environment variables');
        }
        this.googleApiKey = key; 
      }
    
    


  async createOrUpdateDriver(driver: any) {
    const { driverId, deviceId, phoneNumber, fullName, photo, status, state } = driver;

    if (status !== 'active') {
      throw new ForbiddenException('Driver is not active and cannot be updated');
   }

    return this.prisma.driverCopy.upsert({
      where: { driverId_deviceId: { driverId, deviceId } },
      update: { state },
      create: { driverId, deviceId, phoneNumber, fullName, photo, state },
    });
  }






  async checkDriverTrip(driver: any) {
    const { driverId } = driver;

    const activeTrip = await this.prisma.trips.findFirst({
      where: { driverId, status: 'inRoute' },
    });
    
    if (activeTrip) {
      return true;
    } else {
      return false;
    }
  
  }
  
  
  
  
  
  
  
  
  
  
  
  
// async getTripSummary(driver: any) {
//     const { id: driverId, deviceId, status } = driver;

//     const startOfDay = dayjs().startOf('day').toDate();
//     const endOfDay = dayjs().endOf('day').toDate();

//     const trips = await this.prisma.trips.findMany({
//       where: {
//         driverId,
//         status: 'done',
//         dropoffAt: { gte: startOfDay, lte: endOfDay },
//       },
//       select: {
//         fare: true,
//         distance: true,
//       },
//     });

//     const totalTrips = trips.length;
//     const totalFare = trips.reduce((sum, t) => sum + Number(t.fare || 0), 0);
//     const totalDistance = trips.reduce((sum, t) => sum + Number(t.distance || 0), 0);

//     const driverInfo = await firstValueFrom(
//       this.userClient.send('get-driver-info', { driverId, deviceId })
//     );

//     return {
//       totalTrips,
//       totalFare,
//       totalDistance,
//       balance: driverInfo?.Balance ?? 0,
//       emergencyPhoneNumber: driverInfo?.emergencyPhoneNumber ?? null,
//     };
//   }


async getTripSummary(driver: any) {
    const { id: driverId, deviceId } = driver;

    // ---- Handle any unfinished trips ----
    const unfinishedTrip = await this.prisma.trips.findFirst({
      where: { driverId, status: 'inRoute' },
    });

    if (unfinishedTrip) {
      let dropoffLocation: string | null = null;
      let dropoffAt: Date = new Date();

      const routePoints = Array.isArray(unfinishedTrip.routePoints)
        ? unfinishedTrip.routePoints
        : [];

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

      // Update the trip as done
      await this.prisma.trips.update({
        where: { id: unfinishedTrip.id },
        data: {
          status: 'done',
          dropoffLocation,
          dropoffAt,
        },
      });

      console.log(`Auto-ended unfinished trip ${unfinishedTrip.id} for driver ${driverId}`);
    }

    // ---- Calculate today's completed trips ----
    const startOfDay = dayjs().startOf('day').toDate();
    const endOfDay = dayjs().endOf('day').toDate();

    const trips = await this.prisma.trips.findMany({
      where: {
        driverId,
        status: 'done',
        dropoffAt: { gte: startOfDay, lte: endOfDay },
      },
      select: { fare: true, distance: true },
    });

    const totalTrips = trips.length;
    const totalFare = trips.reduce((sum, t) => sum + Number(t.fare || 0), 0);
    const totalDistance = trips.reduce((sum, t) => sum + Number(t.distance || 0), 0);

    // ---- Fetch driver info from user service ----
    const driverInfo = await firstValueFrom(
      this.userClient.send('get-driver-info', { driverId, deviceId }),
    );

    return {
      totalTrips,
      totalFare,
      totalDistance,
      balance: driverInfo?.Balance ?? 0,
      emergencyPhoneNumber: driverInfo?.emergencyPhoneNumber ?? null,
    };
  }







  async startTrip(
    driver: any,
    passengerPhoneNumber: string,
    pickupLocation: string,
    pickupAt: Date,
    dropoffLocation: string,
  ) {
    const { id: driverId, deviceId } = driver;

    const trip = await this.prisma.trips.create({
      data: {
        driverId,
        passengerPhoneNumber,
        pickupLocation,
        pickupAt,
        dropoffLocation,
        status: 'inRoute', 
      },
    });

    return trip;
  }




async updateTrip(
  driver: any,
  tripId: string,
  fare: number,
  distance: number,
  routePoints: any[],
) {
  const { id: driverId } = driver;

  const trip = await this.prisma.trips.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new NotFoundException('Trip not found.');
  }

  if (trip.driverId !== driverId) {
    throw new ForbiddenException('You are not allowed to update this trip.');
  }

  if (trip.status !== 'inRoute') {
    throw new BadRequestException('This trip is already completed.');
  }

  const now = new Date();
  const durationHours = Math.floor((now.getTime() - trip.pickupAt.getTime()) / 3600000);

  const updatedTrip = await this.prisma.trips.update({
    where: { id: trip.id },
    data: {
      fare,
      distance,
      duration: durationHours,
      routePoints,
    },
  });

  return updatedTrip;
}






async endTrip(
  driver: any,
  tripId: string,
  fare: number,
  distance: number,
  dropoffLocation: string,
  routePoints: any[],
) {
  const { id: driverId } = driver;

  const trip = await this.prisma.trips.findUnique({
    where: { id: tripId },
  });

  if (!trip) {
    throw new NotFoundException('Trip not found.');
  }

  if (trip.driverId !== driverId) {
    throw new ForbiddenException('You are not allowed to end this trip.');
  }

  if (trip.status !== 'inRoute') {
    throw new BadRequestException('Trip has already been completed or canceled.');
  }

  const dropoffAt = new Date();

  const durationHours = Math.floor((dropoffAt.getTime() - trip.pickupAt.getTime()) / 3600000);

  const updatedTrip = await this.prisma.trips.update({
    where: { id: trip.id },
    data: {
      status: 'done',
      fare,
      distance,
      dropoffLocation,
      routePoints,
      dropoffAt,
      duration: durationHours,
    },
  });

  return updatedTrip;
}



async getTripHistory(driverId: string, page = 1, limit = 10) {
  const skip = (page - 1) * limit;

  const [trips, totalCount] = await Promise.all([
    this.prisma.trips.findMany({
      where: { driverId },
      orderBy: { pickupAt: 'desc' },
      skip,
      take: limit,
      select: {
        id: true,
        passengerPhoneNumber: true,
        pickupLocation: true,
        dropoffLocation: true,
        fare: true,
        distance: true,
        duration: true,
        pickupAt: true,
        dropoffAt: true,
        status: true,
      },
    }),
    this.prisma.trips.count({ where: { driverId } }),
  ]);

  const formattedTrips = trips.map((trip) => ({
    id: trip.id,
    passengerPhoneNumber: trip.passengerPhoneNumber,
    pickupLocation: trip.pickupLocation,
    dropoffLocation: trip.dropoffLocation ?? 'N/A',
    fare: trip.fare ? Number(trip.fare) : 0,
    distance: trip.distance ? Number(trip.distance) : 0,
    duration: trip.duration ?? 0,
    pickupTime: dayjs(trip.pickupAt).format('MMM DD, YYYY hh:mm A'),
    dropoffTime: trip.dropoffAt
      ? dayjs(trip.dropoffAt).format('MMM DD, YYYY hh:mm A')
      : 'N/A',
    status: trip.status,
  }));

  return {
    page,
    limit,
    totalTrips: totalCount,
    totalPages: Math.ceil(totalCount / limit),
    data: formattedTrips,
  };
}




}
