import { Injectable, ForbiddenException, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { firstValueFrom } from 'rxjs';
import { ClientProxy } from '@nestjs/microservices';
import dayjs from 'dayjs';



@Injectable()
export class TripsService {
    constructor(
      @Inject('USER_SERVICE') private userClient: ClientProxy,
      private prisma: PrismaService) {}
    
    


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
  
  
  
  
  
  
  
  
  
  
  
  
async getTripSummary(driver: any) {
    const { id: driverId, deviceId, status } = driver;

    const startOfDay = dayjs().startOf('day').toDate();
    const endOfDay = dayjs().endOf('day').toDate();

    const trips = await this.prisma.trips.findMany({
      where: {
        driverId,
        status: 'done',
        dropoffAt: { gte: startOfDay, lte: endOfDay },
      },
      select: {
        fare: true,
        distance: true,
      },
    });

    const totalTrips = trips.length;
    const totalFare = trips.reduce((sum, t) => sum + Number(t.fare || 0), 0);
    const totalDistance = trips.reduce((sum, t) => sum + Number(t.distance || 0), 0);

    const driverInfo = await firstValueFrom(
      this.userClient.send('get-driver-info', { driverId, deviceId })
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
    fare: number,
    distance: number,
    routePoints: any[],
  ) {
    const { id: driverId } = driver;

    const trip = await this.prisma.trips.findFirst({
      where: {
        driverId,
        status: 'inRoute',
      },
    });

    if (!trip) {
      throw new NotFoundException('No active trip found for this driver.');
    }

    const now = new Date();
    const durationHours  = Math.floor((now.getTime() - trip.pickupAt.getTime()) / 3600000);

    const updatedTrip = await this.prisma.trips.update({
      where: { id: trip.id },
      data: {
        fare,
        distance,
        duration: durationHours ,
        routePoints,
      },
    });

    return updatedTrip;
  }






   async endTrip(driver: any, fare: number, distance: number, dropoffLocation: string) {
    const { driverId } = driver;
    
    const trip = await this.prisma.trips.findFirst({
      where: {
        driverId,
        status: 'inRoute',
      },
    });


    if (!trip) {
      throw new BadRequestException('No active trip found for this driver');
    }

    const dropoffAt = new Date();

    const updatedTrip = await this.prisma.trips.update({
      where: { id: trip.id },
      data: {
        status: 'done',
        fare,
        distance,
        dropoffLocation,
        dropoffAt,
      },
    });

    return updatedTrip;
  }



}
