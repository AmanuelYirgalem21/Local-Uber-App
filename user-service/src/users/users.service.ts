import { Injectable,Inject } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { updateProfileSchema } from './schemas/driver-profile-schema';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
// import { HttpService } from '@nestjs/axios';
// import { firstValueFrom } from 'rxjs';
import { ClientProxy } from '@nestjs/microservices';


@Injectable()
export class UsersService {
    constructor(
        @Inject('TRIP_SERVICE') private tripClient: ClientProxy,
        private readonly prisma: PrismaService) {}





async agreeTerms(driver: any, agreed: boolean, marketingEmail: boolean) {
    if (!agreed) {
        return {
            driverId: driver.id,
            status: driver.status,
            marketingEmail: driver.marketingEmail,
        };
    }

    const updatedDriver = await this.prisma.driverInfo.update({
        where: { id: driver.id },
        data: {
            status: 'agreed',
            marketingEmail: marketingEmail,
        },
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
            status: updatedDriver.status,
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








  async toggleDriverState(driverInfo: any) {
    const { driverId, deviceId } = driverInfo;

    const allDevices = await this.prisma.driverDevice.findMany({
      where: { driverId },
    });

    const otherOnlineDevice = allDevices.find(
      d => d.deviceId !== deviceId && d.state === 'online'
    );

    if (!otherOnlineDevice) {
      await this.prisma.driverDevice.update({
        where: { driverId_deviceId: { driverId, deviceId } },
        data: { state: 'online' },
      });

      this.tripClient.emit('driver-state-changed', {
        driverId,
        deviceId,
        state: 'online',
        profile: driverInfo.profile, 
      });

      return { message: 'Device is now online' };
    }

    const trips = await this.tripClient
      .send('check-driver-trip', { driverId })
      .toPromise();

    const inRouteTrip = trips.find(trip => trip.status === 'inRoute');
    if (inRouteTrip) {
      throw new BadRequestException("You can't go online. Driver is in route");
    }

    await this.prisma.driverDevice.update({
      where: {
        driverId_deviceId: { driverId, deviceId: otherOnlineDevice.deviceId },
      },
      data: { state: 'offline' },
    });

    await this.prisma.driverDevice.update({
      where: { driverId_deviceId: { driverId, deviceId } },
      data: { state: 'online' },
    });

    this.tripClient.emit('driver-state-changed', {
      driverId,
      deviceId,
      state: 'online',
      profile: driverInfo.profile,
    });

    return { message: 'Device switched online and previous online device set offline' };
  }


}
