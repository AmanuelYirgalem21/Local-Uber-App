import { Injectable,Inject, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { updateProfileSchema } from './schemas/driver-profile-schema';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { ClientProxy } from '@nestjs/microservices';


@Injectable()
export class UsersService {
  private companyLat: number;
  private companyLng: number;

    constructor(
        @Inject('TRIP_SERVICE') private tripClient: ClientProxy,
        private readonly prisma: PrismaService,
        private readonly awsCsvService: AwsCsvService,
        private readonly configService: ConfigService) {

        const lat = this.configService.get<string>('COMPANY_LAT');
        const lng = this.configService.get<string>('COMPANY_LNG');
        if (!lat || !lng) {
          throw new Error('Company coordinates (COMPANY_LAT, COMPANY_LNG) missing in environment variables');
        }
        
        this.companyLat = parseFloat(lat);
        this.companyLng = parseFloat(lng);

        }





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
            photo: data.photo,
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





  async ensurePassengerExists(phoneNumber: string) {
    const existing = await this.prisma.passenger.findUnique({
      where: { phoneNumber },
    });

    if (!existing) {
      return this.prisma.passenger.create({ data: { phoneNumber } });
    }

    return existing;
  }




async toggleDriverState(driverInfo: any, targetState: 'online' | 'offline',  currentLocation: { lat: number; lng: number },) {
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
                data: { state: 'online' , currentLocation },
            });
            
            await firstValueFrom(
                this.tripClient.send('driver.state.change', {
                    driverId,
                    deviceId,
                    status,
                    state: 'online',
                    currentLocation ,
                })
            );
            
            return { message: 'Device is now online' };
        }
        
        const hasActiveTrip = await firstValueFrom(
            this.tripClient.send('driver.trip.check', { driverId })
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
            data: { state: 'online' , currentLocation },
        });
        
        await firstValueFrom(
            this.tripClient.send('driver.state.change', {
                driverId,
                deviceId,
                status,
                state: 'online',
                currentLocation ,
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
            this.tripClient.send('driver.trip.check', { driverId })
        );
        
        if (hasActiveTrip) {throw new BadRequestException("You can't go offline while in an active trip");}

        await this.prisma.driverDevice.update({
            where: { driverId_deviceId: { driverId, deviceId } },
            data: { state: 'offline' , currentLocation },
                 });
        
        await firstValueFrom(
            this.tripClient.send('driver.state.change', { driverId, deviceId, status, state: 'offline' , currentLocation })
        );
        
        return { message: 'Device is now offline' };
    
    }

}














async getDriverInfo(driverId: string) {
    return this.prisma.driverInfo.findUnique({
        where: { id: driverId },
        select: {
            balance: true,
            emergencyPhoneNumber: true,
        },
    });
}















async submitFeedback(driverId: string, feedback: string) {
    if (!feedback || feedback.trim().length === 0) {
      throw new BadRequestException('Feedback cannot be empty');
    }

    const driverExists = await this.prisma.driverInfo.findUnique({
      where: { id: driverId },
    });

    if (!driverExists) {
      throw new BadRequestException('Driver not found');
    }

    await this.prisma.feedback.create({
      data: {
        driverId,
        feedback,
      },
    });

    return { message: 'Feedback submitted successfully' };
  }
  






  
  async deleteDriver(driverId: string) {
    const driver = await this.prisma.driverInfo.findUnique({
        where: { id: driverId },
    });
    
    if (!driver) {
        throw new NotFoundException('Driver not found');
    }
    
    await this.prisma.driverInfo.update({
        where: { id: driverId },
        data: { status: 'deleted' },
    });
    
    return { message: 'Driver deleted successfully' };

}















 async requestProfileUpdate(driver: any, body: any) {
    const { id: driverId } = driver;
    const {
      fullName,
      phoneNumber,
      driverLicenseNumber,
      photo,
      vehiclePhoto,
      model,
      productionYear,
      seatCount,
      color,
      plateNumber,
      boardNumber,
      emergencyPhoneNumber,
    } = body;

    // 1️⃣ Update emergency phone directly
    if (emergencyPhoneNumber) {
      await this.prisma.driverInfo.update({
        where: { id: driverId },
        data: { emergencyPhoneNumber },
      });
    }

    await this.prisma.driverProfilePending.upsert({
      where: { driverId },
      update: {
        fullName,
        phoneNumber,
        driverLicenseNumber,
        photo,
      },
      create: {
        driverId,
        fullName,
        phoneNumber,
        driverLicenseNumber,
        photo,
      },
    });

    await this.prisma.vehicleInfoPending.upsert({
      where: { driverId },
      update: {
        vehiclePhoto,
        model,
        productionYear,
        seatCount,
        color,
        plateNumber,
        boardNumber,
      },
      create: {
        driverId,
        vehiclePhoto,
        model,
        productionYear,
        seatCount,
        color,
        plateNumber,
        boardNumber,
      },
    });

    return { message: 'Profile update submitted successfully and pending admin approval' };
  }





//   async getOnlineDrivers(params: {
//   name?: string;
//   phoneNumber?: string;
//   page?: number;
//   limit?: number;
// }) {
//   const { name, phoneNumber, page = 1, limit = 10 } = params;
//   const offset = (page - 1) * limit;

//   const filters: string[] = [`dd.state = 'online'`];
//   if (name) filters.push(`di."fullName" ILIKE '${name}%'`);
//   if (phoneNumber) filters.push(`di."phoneNumber" ILIKE '${phoneNumber}%'`);

//   const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

//   const sql = `
//     SELECT 
//       di.id,
//       di."fullName",
//       di."phoneNumber",
//       di."photo",
//       haversine_distance(
//           ${this.companyLat},
//           ${this.companyLng},
//           (di."lastLocation"->>'lat')::float,
//           (di."lastLocation"->>'lng')::float
//       ) AS distance
//     FROM "DriverInfo" di
//     INNER JOIN "DriverDevice" dd ON di.id = dd."driverId"
//     ${whereClause}
//     ORDER BY distance ASC
//     LIMIT ${limit} OFFSET ${offset};
//   `;

//   const drivers = await this.prisma.$queryRawUnsafe(sql);

//   // total count
//   let countQuery = `
//     SELECT COUNT(*) 
//     FROM "DriverInfo" di
//     INNER JOIN "DriverDevice" dd ON di.id = dd."driverId"
//     WHERE dd.state = 'online'
//   `;
//   if (name) countQuery += ` AND di."fullName" ILIKE '${name}%'`;
//   if (phoneNumber) countQuery += ` AND di."phoneNumber" ILIKE '${phoneNumber}%'`;

//   const totalResult = await this.prisma.$queryRawUnsafe<{ count: string }[]>(countQuery);
//   const total = parseInt(totalResult[0]?.count || '0', 10);

//   return { total, drivers };
// }




async getOnlineDrivers(params: {
  name?: string;
  phoneNumber?: string;
  page?: number;
  limit?: number;
  centerLat?: number;   // optional custom center
  centerLng?: number;
}) {
  const { name, phoneNumber, page = 1, limit = 10, centerLat, centerLng } = params;
  const offset = (page - 1) * limit;

  // Use provided coordinates or default company center
  const lat = centerLat ?? this.companyLat;
  const lng = centerLng ?? this.companyLng;

  const filters: string[] = [`dd.state = 'online'`];
  if (name) filters.push(`di."fullName" ILIKE '${name}%'`);
  if (phoneNumber) filters.push(`di."phoneNumber" ILIKE '${phoneNumber}%'`);

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

  const sql = `
    SELECT 
      di.id,
      di."fullName",
      di."phoneNumber",
      di."photo",
      haversine_distance(
          ${lat},
          ${lng},
          (di."lastLocation"->>'lat')::float,
          (di."lastLocation"->>'lng')::float
      ) AS distance
    FROM "DriverInfo" di
    INNER JOIN "DriverDevice" dd ON di.id = dd."driverId"
    ${whereClause}
    ORDER BY distance ASC
    LIMIT ${limit} OFFSET ${offset};
  `;

  const drivers = await this.prisma.$queryRawUnsafe(sql);

  // total count for pagination
  let countQuery = `
    SELECT COUNT(*) 
    FROM "DriverInfo" di
    INNER JOIN "DriverDevice" dd ON di.id = dd."driverId"
    WHERE dd.state = 'online'
  `;
  if (name) countQuery += ` AND di."fullName" ILIKE '${name}%'`;
  if (phoneNumber) countQuery += ` AND di."phoneNumber" ILIKE '${phoneNumber}%'`;

  const totalResult = await this.prisma.$queryRawUnsafe<{ count: string }[]>(countQuery);
  const total = parseInt(totalResult[0]?.count || '0', 10);

  return { total, drivers };
}
















async getDriversAdmin(params: {
  name?: string;
  phoneNumber?: string;
  status?: string;
  minBalance?: number;
  maxBalance?: number;
  updateRequest?: boolean;
  sortByEarnings?: 'asc' | 'desc';
  page?: number;
  limit?: number;
}) {
  const {
    name,
    phoneNumber,
    status,
    minBalance,
    maxBalance,
    updateRequest,
    sortByEarnings = 'desc',
    page = 1,
    limit = 10,
  } = params;

  const offset = (page - 1) * limit;

  // 🧱 Filters
  const filters: string[] = [];
  if (status) filters.push(`di.status = '${status}'`);
  if (name) filters.push(`di."fullName" ILIKE '${name}%'`);
  if (phoneNumber) filters.push(`di."phoneNumber" ILIKE '${phoneNumber}%'`);
  if (minBalance !== undefined) filters.push(`di."Balance" >= ${minBalance}`);
  if (maxBalance !== undefined) filters.push(`di."Balance" <= ${maxBalance}`);
  if (updateRequest) filters.push(`dp.id IS NOT NULL`); // has pending profile update

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

  // 🧮 Main query
  const sql = `
    SELECT 
      di.status,
      di."fullName" AS name,
      di."phoneNumber",
      di."emergencyPhoneNumber",
      di."driverLicenseNumber",
      di."Balance" AS creditBalance,
      COALESCE(SUM(t.fare), 0) AS "totalEarnings",
      di."createdAt" AS "registeredAt",
      MIN(t."pickupAt") AS "approvedAt"
    FROM "DriverInfo" di
    LEFT JOIN "Trips" t ON t."driverId" = di.id AND t.status = 'completed'
    LEFT JOIN "DriverProfilePending" dp ON dp."driverId" = di.id
    ${whereClause}
    GROUP BY di.id, dp.id
    ORDER BY "totalEarnings" ${sortByEarnings.toUpperCase()}
    LIMIT ${limit} OFFSET ${offset};
  `;

  const drivers = await this.prisma.$queryRawUnsafe(sql);

  // 🧮 Total count for pagination
  const countSql = `
    SELECT COUNT(DISTINCT di.id)::int AS total
    FROM "DriverInfo" di
    LEFT JOIN "DriverProfilePending" dp ON dp."driverId" = di.id
    ${whereClause};
  `;
  const totalResult = await this.prisma.$queryRawUnsafe<{ total: number }[]>(countSql);
  const total = totalResult[0]?.total || 0;

  return { total, drivers };
}












async exportDriversToCsv(params: { startDate?: string; endDate?: string }) {
  const { startDate, endDate } = params;

  const drivers = await this.prisma.$queryRawUnsafe<any>(`
    SELECT
      di.status,
      di."fullName" AS name,
      di."phoneNumber",
      di."emergencyPhoneNumber",
      di."driverLicenseNumber",
      di."Balance" AS creditBalance,
      COALESCE(SUM(t.fare), 0) AS totalEarnings,
      di."createdAt" AS registeredAt,
      MIN(t."pickupAt") AS approvedAt
    FROM "DriverInfo" di
    LEFT JOIN "Trips" t ON t."driverId" = di.id AND t.status = 'completed'
    WHERE di."createdAt" BETWEEN '${startDate}' AND '${endDate}'
    GROUP BY di.id
    ORDER BY di."createdAt" ASC;
  `);

  if (!drivers.length) throw new Error('No driver records found.');

  const headers = [
    { id: 'status', title: 'Status' },
    { id: 'name', title: 'Name' },
    { id: 'phoneNumber', title: 'Phone Number' },
    { id: 'emergencyPhoneNumber', title: 'Emergency Contact' },
    { id: 'driverLicenseNumber', title: 'License Number' },
    { id: 'creditBalance', title: 'Credit Balance' },
    { id: 'totalEarnings', title: 'Total Earnings' },
    { id: 'registeredAt', title: 'Registered At' },
    { id: 'approvedAt', title: 'Approved At' },
  ];

  const fileUrl = await this.awsCsvService.uploadCsv(headers, drivers, 'driver-reports');

  return { url: fileUrl };
}





  async getDriverDetails(driverId: string) {
    const driver = await this.prisma.driverInfo.findUnique({
      where: { id: driverId },
      include: {
        vehicleInfo: true,
        profilePending: true,
        vehiclePending: true,
      },
    });

    if (!driver) {
      throw new NotFoundException('Driver not found');
    }

    return {
      id: driver.id,
      fullName: driver.fullName,
      phoneNumber: driver.phoneNumber,
      status: driver.status,
      driverLicenseNumber: driver.driverLicenseNumber,
      emergencyPhoneNumber: driver.emergencyPhoneNumber,
      balance: driver.balance,
      photo: driver.photo,
      createdAt: driver.createdAt,
      approvedAt: driver.approvedAt,
      rejectionReason: driver.rejectionReason,
      vehicle: driver.vehicleInfo
        ? {
            model: driver.vehicleInfo.model,
            color: driver.vehicleInfo.color,
            plateNumber: driver.vehicleInfo.plateNumber,
            boardNumber: driver.vehicleInfo.boardNumber,
            seatCount: driver.vehicleInfo.seatCount,
            productionYear: driver.vehicleInfo.productionYear,
            vehiclePhoto: driver.vehicleInfo.vehiclePhoto,
          }
        : null,
      pendingUpdates: {
        profile: driver.profilePending ?? null,
        vehicle: driver.vehiclePending ?? null,
      },
    };
  }






  async getDriverProfilePending(driverId: string) {
    const pending = await this.prisma.driverProfilePending.findUnique({
      where: { driverId },
      include: {
        driver: {
          select: {
            id: true,
            fullName: true,
            phoneNumber: true,
            driverLicenseNumber: true,
            photo: true,
          },
        },
      },
    });
    if (!pending) return null;

    return {
      driverId: pending.driverId,
      current: pending.driver,
      requested: {
        fullName: pending.fullName,
        phoneNumber: pending.phoneNumber,
        driverLicenseNumber: pending.driverLicenseNumber,
        photo: pending.photo,
      },
      createdAt: pending.createdAt,
    };
  }

  async getVehicleProfilePending(driverId: string) {
    const pending = await this.prisma.vehicleInfoPending.findUnique({
      where: { driverId },
      include: {
        driver: {
          select: { vehicleInfo: true },
        },
      },
    });
    if (!pending) return null;

    return {
      driverId: pending.driverId,
      current: pending.driver.vehicleInfo,
      requested: pending,
      createdAt: pending.createdAt,
    };
  }

  // ------------------ APPROVE / REJECT ------------------

  async approveDriverProfile(driverId: string) {
    const pending = await this.prisma.driverProfilePending.findUnique({ where: { driverId } });
    if (!pending) throw new NotFoundException('No pending driver profile found.');

    await this.prisma.$transaction(async (tx) => {
      await tx.driverInfo.update({
        where: { id: driverId },
        data: {
          fullName: pending.fullName ?? undefined,
          phoneNumber: pending.phoneNumber ?? undefined,
          driverLicenseNumber: pending.driverLicenseNumber ?? undefined,
          photo: pending.photo ?? undefined,
          rejectionReason: null, // clear previous rejection
          approvedAt: new Date(),
        },
      });
      await tx.driverProfilePending.delete({ where: { driverId } });
    });

    return { ok: true, message: 'Driver profile update approved successfully.' };
  }

  async rejectDriverProfile(driverId: string, rejectionReason: string) {
    const pending = await this.prisma.driverProfilePending.findUnique({ where: { driverId } });
    if (!pending) throw new NotFoundException('No pending driver profile found.');

    await this.prisma.$transaction(async (tx) => {
      await tx.driverInfo.update({
        where: { id: driverId },
        data: { rejectionReason },
      });
      await tx.driverProfilePending.delete({ where: { driverId } });
    });

    return { ok: true, message: 'Driver profile update rejected.', rejectionReason };
  }

  async approveVehicleProfile(driverId: string) {
    const pending = await this.prisma.vehicleInfoPending.findUnique({ where: { driverId } });
    if (!pending) throw new NotFoundException('No pending vehicle update found.');

    await this.prisma.$transaction(async (tx) => {
      await tx.vehicleInfo.upsert({
        where: { driverId },
        update: {
          model: pending.model ?? undefined,
          color: pending.color ?? undefined,
          plateNumber: pending.plateNumber ?? undefined,
          boardNumber: pending.boardNumber ?? undefined,
          seatCount: pending.seatCount ?? undefined,
          productionYear: pending.productionYear ?? undefined,
          vehiclePhoto: pending.vehiclePhoto ?? undefined,
          rejectionReason: null,
        },
        create: {
          driverId,
          model: pending.model!,
          color: pending.color!,
          plateNumber: pending.plateNumber!,
          boardNumber: pending.boardNumber!,
          seatCount: pending.seatCount!,
          productionYear: pending.productionYear!,
          vehiclePhoto: pending.vehiclePhoto!,
        },
      });
      await tx.vehicleInfoPending.delete({ where: { driverId } });
    });

    return { ok: true, message: 'Vehicle info update approved successfully.' };
  }

  async rejectVehicleProfile(driverId: string, rejectionReason: string) {
    const pending = await this.prisma.vehicleInfoPending.findUnique({ where: { driverId } });
    if (!pending) throw new NotFoundException('No pending vehicle update found.');

    await this.prisma.$transaction(async (tx) => {
      await tx.vehicleInfo.updateMany({
        where: { driverId },
        data: { rejectionReason },
      });
      await tx.vehicleInfoPending.delete({ where: { driverId } });
    });

    return { ok: true, message: 'Vehicle update rejected.', rejectionReason };
  }




  
  async getDrivers(params: {
    status?: string;
    productionYear?: number;
    seatCount?: number;
    page?: number;
    limit?: number;
  }) {
    const { status, productionYear, seatCount, page = 1, limit = 10 } = params;

    const validStatuses = ['initialized', 'agreed', 'completed', 'rejected'];
    if (status && !validStatuses.includes(status)) {
      throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
    }

    const offset = (page - 1) * limit;

    // 🧱 Build where clause
    const where: any = {};
    if (status) where.status = status;
    if (productionYear || seatCount) {
      where.vehicleInfo = {};
      if (productionYear) where.vehicleInfo.productionYear = productionYear;
      if (seatCount) where.vehicleInfo.seatCount = seatCount;
    }

    // 🧮 Fetch drivers with vehicle info
    const [drivers, total] = await Promise.all([
      this.prisma.driverInfo.findMany({
        where,
        include: { vehicleInfo: true },
        skip: offset,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      this.prisma.driverInfo.count({ where }),
    ]);

    return {
      total,
      page,
      totalPages: Math.ceil(total / limit),
      drivers: drivers.map((d) => ({
        id: d.id,
        fullName: d.fullName,
        phoneNumber: d.phoneNumber,
        status: d.status,
        balance: d.balance,
        vehicle: d.vehicleInfo
          ? {
              model: d.vehicleInfo.model,
              productionYear: d.vehicleInfo.productionYear,
              seatCount: d.vehicleInfo.seatCount,
              plateNumber: d.vehicleInfo.plateNumber,
              color: d.vehicleInfo.color,
            }
          : null,
      })),
    };
  }
  

  async sendHiToTripService() {
    console.log('Sending "hi" to Trip Service...');
    await firstValueFrom(this.tripClient.emit('say.hi', { message: 'hi' }));
    return { ok: true, message: 'Sent "hi" to Trip Service' };
  }




}
