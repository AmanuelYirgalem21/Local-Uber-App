import { Injectable,Inject, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { updateProfileSchema } from './schemas/driver-profile-schema';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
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











  async getPassengerInfo(phoneNumber: string) {
    let passenger = await this.prisma.passenger.findUnique({
      where: { phoneNumber },
    });

    if (!passenger) {
      passenger = await this.prisma.passenger.create({
        data: { phoneNumber },
      });
    }

    return passenger;
  }








async toggleDriverState(driverInfo: any, targetState: 'online' | 'offline') {
    const { driverId, deviceId, status } = driverInfo;
    
    if (targetState === 'online') {
        const onlineDevice = await this.prisma.driverDevice.findFirst({
            where: {
                driverId,
                state: 'online',
            },
        });
        
        if (onlineDevice?.deviceId === deviceId) {
            return { message: 'You are already online' };
        }
        
        if (!onlineDevice) {
            await this.prisma.driverDevice.update({
                where: { driverId_deviceId: { driverId, deviceId } },
                data: { state: 'online' },
            });
            
            await firstValueFrom(
                this.tripClient.send('driver.state.change', {
                    driverId,
                    deviceId,
                    status,
                    state: 'online',
                })
            );
            
            return { message: 'Device is now online' };
        }
        
        const hasActiveTrip = await firstValueFrom(
            this.tripClient.send('check-driver-trip', { driverId })
        );
        
        if (hasActiveTrip) {
            throw new BadRequestException("You can't go online. Another device has an active trip"

            );
        
        }
        
        await this.prisma.driverDevice.update({
            where: { driverId_deviceId: { driverId, deviceId: onlineDevice.deviceId } },
            data: { state: 'offline' },
        });
        
        await this.prisma.driverDevice.update({
            where: { driverId_deviceId: { driverId, deviceId } },
            data: { state: 'online' },
        });
        
        await firstValueFrom(
            this.tripClient.send('driver.state.change', {
                driverId,
                deviceId,
                status,
                state: 'online',
            })
        );
        
        return { message: 'Device switched online and previous online device set offline' };
    
    }
    
    if (targetState === 'offline') {
        const currentDevice = await this.prisma.driverDevice.findUnique({
            where: { driverId_deviceId: { driverId, deviceId } },
        });
        
        if (!currentDevice) {
            throw new NotFoundException('Driver device not found');
        }
        
        if (currentDevice.state === 'offline') {
            return { message: 'Device is already offline' };
        }
        
        const hasActiveTrip = await firstValueFrom(
            this.tripClient.send('check-driver-trip', { driverId })
        );
        
        if (hasActiveTrip) {throw new BadRequestException("You can't go offline while in an active trip");}

        await this.prisma.driverDevice.update({
            where: { driverId_deviceId: { driverId, deviceId } },
            data: { state: 'offline' },
        });
        
        await firstValueFrom(
            this.tripClient.send('driver.state.change', { driverId, deviceId, status, state: 'offline' })
        );
        
        return { message: 'Device is now offline' };
    
    }

}





async getDriverInfo(driverId: string) {
    return this.prisma.driverInfo.findUnique({
        where: { id: driverId },
        select: {
            Balance: true,
            emergencyPhoneNumber: true,
        },
    });
}



}
