import { Injectable } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { updateProfileSchema } from './schemas/driver-profile-schema';
import { z } from 'zod';


@Injectable()
export class UsersService {
    constructor(private prisma: PrismaService) {}
    
    async agreeTerms(driverId: string, agreed: boolean, marketingEmail: boolean) {
        const updatedDriver = await this.prisma.driverInfo.update({
            where: { id: driverId },
            data: {
                status: agreed ? 'agreed' : undefined, 
                marketingEmail,
            
            },
        
        });
        
        return {
            id: updatedDriver.id,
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
    const driver = await this.prisma.driverInfo.findUnique({ where: { id: driverId } });
    if (!driver) throw new Error('Driver not found');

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
      },
    });

    return {
      driver: {
        id: updatedDriver.id,
        fullName: updatedDriver.fullName,
        driverLicenseNumber: updatedDriver.driverLicenseNumber,
      },
      vehicle,
    };
  }


}
