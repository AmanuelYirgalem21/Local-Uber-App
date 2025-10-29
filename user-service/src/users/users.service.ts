import { Injectable,Inject } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { updateProfileSchema } from './schemas/driver-profile-schema';
import { z } from 'zod';
import { HttpService } from '@nestjs/axios';
import { firstValueFrom } from 'rxjs';
import { ClientProxy } from '@nestjs/microservices';


@Injectable()
export class UsersService {
    constructor(
        // @Inject('TRIP_SERVICE') private tripClient: ClientProxy,
        private readonly prisma: PrismaService) {}





    
async agreeTerms(driverId: string, agreed: boolean, marketingEmail: boolean) {
    const updateData: any = {};

    if (agreed) {
        updateData.status = 'agreed';
        updateData.marketingEmail = marketingEmail; 
    }

    const updatedDriver = await this.prisma.driverInfo.update({
        where: { id: driverId },
        data: updateData,
    });

    return {
        driverId: updatedDriver.id,
        status: updatedDriver.status,
        marketingEmail: updatedDriver.marketingEmail,
    };
}










async cancelRegistration(driverId: string) {
    await this.prisma.$transaction(async (tx) => {
        await tx.refreshToken.deleteMany({
            where: { driverId },
        });
        
        await tx.driverInfo.delete({
            where: { id: driverId },
        });
    });

  return { message: 'Registration cancelled successfully' };
}









async updateProfile(driverId: string, data: z.infer<typeof updateProfileSchema>) {
    
    const vehicle = await this.prisma.vehicleInfo.upsert({
        where: { driverId },
        update: {
            vehiclePhoto: data.vehiclePhoto,
            model: data.model,
            productionYear: data.productionYear,
            seatCount: data.seatCount,
            color: data.color,
            plateNumber: data.plateNumber,
            boardNumber: data.boardNumber,
        },
        
        create: {
            driverId,
            vehiclePhoto: data.vehiclePhoto,
            model: data.model,
            productionYear: data.productionYear,
            seatCount: data.seatCount,
            color: data.color,
            plateNumber: data.plateNumber,
            boardNumber: data.boardNumber,
        },
    });
    
    const updatedDriver = await this.prisma.driverInfo.update({
        where: { id: driverId },
        data: {
            fullName: data.fullName,
            driverLicenseNumber: data.driverLicenseNumber,
            status: "completed",
        },
    });
    return {
        driver: {
            driverId: updatedDriver.id,
            fullName: updatedDriver.fullName,
            driverLicenseNumber: updatedDriver.driverLicenseNumber,
        },
        vehicle,
    };

}








  async getDriverBalance(driver: any) {
    return {
      driverId: driver.id,
      balance: driver.balance,
    };
  }






async getEmergencyPhoneNumber(driver: any) {
    return {
      driverId: driver.id,
      emergencyPhoneNumber: driver.emergencyPhoneNumber,
    };
  }









async getPassengerInfo(phoneNumber: string) {
  return await this.prisma.passenger.findUnique({
    where: { phoneNumber },
  });
}



 async toggleStatus(driverId: string, deviceId: string, status: 'ONLINE' | 'OFFLINE') {
    if (status === 'OFFLINE') {
      await this.prisma.driverDevice.updateMany({
        where: { driverId, deviceId },
        data: { state: 'offline' },
      });
      return { message: 'Driver is now offline', deviceId };
    }

    const otherOnline = await this.prisma.driverDevice.findFirst({
      where: {
        driverId,
        deviceId: { not: deviceId },
        state: 'online',
      },
    });

    if (otherOnline) {
      const tripUrl = `http://trip-service:3001/trips/active/${driverId}`;
      let hasActiveTrip = false;

      try {
        const response = await firstValueFrom(this.httpService.get(tripUrl));
        hasActiveTrip = response.data.hasActiveTrip;
      } catch {
        throw new HttpException(
          'Trip service unavailable',
          HttpStatus.SERVICE_UNAVAILABLE,
        );
      }

      if (hasActiveTrip) {
        throw new HttpException(
          'Cannot go online from another device while a trip is active.',
          HttpStatus.BAD_REQUEST,
        );
      }

      await this.prisma.driverDevice.update({
        where: { id: otherOnline.id },
        data: { state: 'offline' },
      });
    }

    await this.prisma.driverDevice.upsert({
      where: { driverId_deviceId: { driverId, deviceId } },
      update: { state: 'online', },
      create: { driverId, deviceId, state: 'online' },
    });

    return { message: 'Driver is now online on this device', deviceId };
  }


}
