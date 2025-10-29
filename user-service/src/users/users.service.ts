import { Injectable,Inject } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { updateProfileSchema } from './schemas/driver-profile-schema';
import { z } from 'zod';
import { ClientProxy } from '@nestjs/microservices';


@Injectable()
export class UsersService {
    constructor(
        @Inject('TRIP_SERVICE') private tripClient: ClientProxy,
        private prisma: PrismaService) {}
    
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



}
