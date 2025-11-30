import { Injectable,Inject, NotFoundException, UnauthorizedException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { updateProfileSchema } from './schemas/driver-profile-schema';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';
import { ClientProxy } from '@nestjs/microservices';


@Injectable()
export class DriversService {
  private companyLat: number;
  private companyLng: number;

    constructor(
        @Inject('TRIP_SERVICE') private tripClient: ClientProxy,
        private readonly prisma: PrismaService,
        private readonly awsCsvService: AwsCsvService,
        private readonly awsUpload: AwsUploadService,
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
  // This will never be false because Zod already validated it
  // But we keep it as defense in depth
  if (!agreed) {
    throw new BadRequestException('You must agree to the terms and conditions to continue.');
  }

  const updatedDriver = await this.prisma.driverInfo.update({
    where: { id: driver.id },
    data: {
      status: 'agreed',
      marketingEmail,
    },
  });

  return {
    message: 'Terms agreed successfully.',
    data: {
      driver: {
        id: updatedDriver.id,
        status: updatedDriver.status, 
        marketingEmail: updatedDriver.marketingEmail,
      },
    },
  };
}











async cancelRegistration(driverId: string) {
  await this.prisma.driverInfo.delete({
    where: { id: driverId },
  });

  return { message: 'Registration cancelled successfully' };
}








async updateProfile(
  driverId: string,
  data: z.infer<typeof updateProfileSchema>,
  files?: { photo?: Express.Multer.File[]; vehiclePhoto?: Express.Multer.File[] },
) {
  let photoUrl = data.photo || '';
  let vehiclePhotoUrl = data.vehiclePhoto || '';

  if (files?.photo?.[0]) {
    photoUrl = await this.awsUpload.uploadFile(files.photo[0].path, 'driver-photos');
  }
  if (files?.vehiclePhoto?.[0]) {
    vehiclePhotoUrl = await this.awsUpload.uploadFile(
      files.vehiclePhoto[0].path,
      'vehicle-photos',
    );
  }

  const vehicle = await this.prisma.vehicleInfo.upsert({
    where: { driverId },
    update: {
      vehiclePhoto: vehiclePhotoUrl,
      model: data.model,
      productionYear: data.productionYear,
      seatCount: data.seatCount,
      color: data.color,
      plateNumber: data.plateNumber,
      boardNumber: data.boardNumber,
    },
    create: {
      driverId,
      vehiclePhoto: vehiclePhotoUrl,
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
      photo: photoUrl,
      status: 'completed',
    },
  });

  return {
    message: 'Profile updated successfully.',
    data: {
      driver: {
        id: updatedDriver.id,
        fullName: updatedDriver.fullName,
        driverLicenseNumber: updatedDriver.driverLicenseNumber,
        status: updatedDriver.status,
        photo: updatedDriver.photo,
      },
      vehicle,
    },
  };
}




// async activationStatus(driverId: string, status: string, rejectionReason?: string | null) {
//   if (status === 'rejected') {
//     return {
//       id: driverId,
//       status,
//       rejectionReason: rejectionReason || null,
//     };
//   } else if (status === 'completed') {
//     return {
//       id: driverId,
//       status: 'completed',
//       message: 'Please wait until the admin reviews your request.',
//     };
//   } else {
//     const activeActivation = await this.prisma.activationCodes.findFirst({
//       where: { driverId, status: 'active' },
// });
//     return {
//       id: driverId,
//       status,
//       channel: activeActivation?.channel,
//     };
//   }
// }


async activationStatus(driverId: string, status: string, rejectionReason?: string | null) {
  if (status === 'rejected') {
    return {
      message: 'Your activation request has been rejected.',
      data: {
        driver: {
          id: driverId,
          status,
          rejectionReason: rejectionReason || null,
        },
      },
    };
  } else if (status === 'completed') {
    return {
      message: 'Please wait until the admin reviews your request.',
      data: {
        driver: {
          id: driverId,
          status: 'completed',
        },
      },
    };
  } else {
    const activeActivation = await this.prisma.activationCodes.findFirst({
      where: { driverId, status: 'active' },
    });

    return {
      message: 'Activation status retrieved successfully.',
      data: {
        driver: {
          id: driverId,
          status,
          channel: activeActivation?.channel,

        },
      },
    };
  }
}











async activate(driverInfo: any, code: string) {
  // 1. Validate activation code
  const activationCode = await this.prisma.activationCodes.findFirst({
    where: {
      driverId: driverInfo.id,
      expiresAt: { gt: new Date() },
      status: 'active',
    },
  });

  if (!activationCode) {
    throw new NotFoundException('No valid activation code found.');
  }

  if (activationCode.code !== code) {
    throw new UnauthorizedException('Invalid activation code.');
  }

  // 2. Activate driver + fetch device state
  const driver = await this.prisma.driverInfo.update({
    where: { id: driverInfo.id },
    data: { status: 'active' },
    include: {
      devices: {
        where: { deviceId: driverInfo.deviceId },
        select: { state: true },
      },
    },
  });

  const deviceState = driver.devices[0]?.state || 'offline';

  // 3. Emit event
  this.tripClient.emit('driver.activated', {
    driverId: driver.id,
    deviceId: driverInfo.deviceId,
    fullName: driver.fullName,
    phoneNumber: driver.phoneNumber,
    photo: driver.photo,
    status: driver.status,
    state: deviceState,
  });



  return {
    message: 'Driver activated successfully.',
    data: {
      driver,   // ← Everything except deviceToken
      deviceState,
    },
  };
}





async getPassengerInfo(phoneNumber: string) {
  let passenger = await this.prisma.passenger.findUnique({
    where: { phoneNumber },
  });

  // Create on first-time
  if (!passenger) {
    passenger = await this.prisma.passenger.create({
      data: { phoneNumber },
    });

    return {
      message: 'Passenger created successfully.',
      data: {
        passenger: {
          id: passenger.id,
          phoneNumber: passenger.phoneNumber,
        },
      },
    };
  }

  return {
    message: 'Passenger retrieved successfully.',
    data: {
      passenger: {
        id: passenger.id,
        phoneNumber: passenger.phoneNumber,
        totalTrips: passenger.totalTrips,
        firstTripAt: passenger.firstTripAt
      },
    },
  };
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











async requestProfileUpdate(
  driver: any,
  body: any,
  files?: { photo?: Express.Multer.File[]; vehiclePhoto?: Express.Multer.File[] },
) {
  const { id: driverId } = driver;
  const {
    fullName,
    phoneNumber,
    driverLicenseNumber,
    model,
    productionYear,
    seatCount,
    color,
    plateNumber,
    boardNumber,
    emergencyPhoneNumber,
  } = body;

  // Upload files to S3 if provided
  let photoUrl: string | undefined = body.photo;
  let vehiclePhotoUrl: string | undefined = body.vehiclePhoto;

  if (files?.photo?.[0]) {
    photoUrl = await this.awsUpload.uploadFile(files.photo[0].path, 'driver-photos');
  }
  if (files?.vehiclePhoto?.[0]) {
    vehiclePhotoUrl = await this.awsUpload.uploadFile(files.vehiclePhoto[0].path, 'vehicle-photos');
  }

  // 1️⃣ Update emergency phone directly
  if (emergencyPhoneNumber) {
    await this.prisma.driverInfo.update({
      where: { id: driverId },
      data: { emergencyPhoneNumber },
    });
  }

  // 2️⃣ Upsert pending profile
  await this.prisma.driverProfilePending.upsert({
    where: { driverId },
    update: {
      fullName,
      phoneNumber,
      driverLicenseNumber,
      photo: photoUrl ?? '', // ensure string
    },
    create: {
      driverId,
      fullName,
      phoneNumber,
      driverLicenseNumber,
      photo: photoUrl ?? '',
    },
  });

  // 3️⃣ Upsert pending vehicle info
  await this.prisma.vehicleInfoPending.upsert({
    where: { driverId },
    update: {
      vehiclePhoto: vehiclePhotoUrl ?? '',
      model,
      productionYear,
      seatCount,
      color,
      plateNumber,
      boardNumber,
    },
    create: {
      driverId,
      vehiclePhoto: vehiclePhotoUrl ?? '',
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






// async getOnlineDrivers(params: {
//   name?: string;
//   phoneNumber?: string;
//   page?: number;
//   limit?: number;
//   centerLat?: number;   // optional custom center
//   centerLng?: number;
// }) {
//   const { name, phoneNumber, page = 1, limit = 10, centerLat, centerLng } = params;
//   const offset = (page - 1) * limit;

//   // Use provided coordinates or default company center
//   const lat = centerLat ?? this.companyLat;
//   const lng = centerLng ?? this.companyLng;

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
//           ${lat},
//           ${lng},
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

//   // total count for pagination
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
  centerLat?: number;
  centerLng?: number;
}) {
  const { name, phoneNumber, page = 1, limit = 10, centerLat, centerLng } = params;
  const offset = (page - 1) * limit;

  // Use provided coordinates or default company center
  const lat = centerLat ?? this.companyLat;
  const lng = centerLng ?? this.companyLng;

  // Build filters
  const filters: string[] = [`dd.state = 'online'`];
  if (name) filters.push(`di."fullName" ILIKE '${name}%'`);
  if (phoneNumber) filters.push(`di."phoneNumber" ILIKE '${phoneNumber}%'`);

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

  // Main driver query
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

  // Count queries
  const filteredCountQuery = `
    SELECT COUNT(*) 
    FROM "DriverInfo" di
    INNER JOIN "DriverDevice" dd ON di.id = dd."driverId"
    ${whereClause};
  `;

  const totalOnlineQuery = `
    SELECT COUNT(*) 
    FROM "DriverDevice"
    WHERE state = 'online';
  `;

  const totalActiveTripsQuery = `
    SELECT COUNT(*) 
    FROM "Trip"
    WHERE status = 'active';
  `;

  const [filteredCountResult, totalOnlineResult, totalActiveTripsResult] =
    await Promise.all([
      this.prisma.$queryRawUnsafe<{ count: string }[]>(filteredCountQuery),
      this.prisma.$queryRawUnsafe<{ count: string }[]>(totalOnlineQuery),
      this.prisma.$queryRawUnsafe<{ count: string }[]>(totalActiveTripsQuery),
    ]);

  const totalFiltered = parseInt(filteredCountResult[0]?.count || '0', 10);
  const totalOnlineDrivers = parseInt(totalOnlineResult[0]?.count || '0', 10);
  const totalActiveTrips = parseInt(totalActiveTripsResult[0]?.count || '0', 10);

  return {
    meta: {
      totalFiltered,
      totalOnlineDrivers,
      totalActiveTrips,
      page,
      limit,
    },
    drivers,
  };
}









async getActiveDrivers(params: {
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












async exportActiveDriversToCsv(params: { startDate?: string; endDate?: string }) {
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
      documents: true, // include driver documents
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
    totalEarning: driver.totalEarning,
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
    documents: driver.documents
      ? {
          vehicleTitle: driver.documents.vehicleTitle,
          driverLicense: driver.documents.driverLicense,
          governmentID: driver.documents.governmentID,
          taxClearanceCertificate: driver.documents.taxClearanceCertificate,
          thirdPartyInsurance: driver.documents.thirdPartyInsurance,
          powerOfAttorney: driver.documents.powerOfAttorney,
          createdAt: driver.documents.createdAt,
          updatedAt: driver.documents.updatedAt,
        }
      : null,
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




  





   async uploadDriverDocuments(
    driverId: string,
    files: {
      vehicleTitle?: Express.Multer.File[];
      driverLicense?: Express.Multer.File[];
      governmentID?: Express.Multer.File[];
      taxClearanceCertificate?: Express.Multer.File[];
      thirdPartyInsurance?: Express.Multer.File[];
      powerOfAttorney?: Express.Multer.File[];
    },
  ) {
    // Check driver exists
    const driver = await this.prisma.driverInfo.findUnique({ where: { id: driverId } });
    if (!driver) throw new NotFoundException('Driver not found');

    // Upload each file if exists
    const uploadedFiles = {
      vehicleTitle: files.vehicleTitle?.[0] ? await this.awsUpload.uploadFile(files.vehicleTitle[0].path, 'driver-documents') : undefined,
      driverLicense: files.driverLicense?.[0] ? await this.awsUpload.uploadFile(files.driverLicense[0].path, 'driver-documents') : undefined,
      governmentID: files.governmentID?.[0] ? await this.awsUpload.uploadFile(files.governmentID[0].path, 'driver-documents') : undefined,
      taxClearanceCertificate: files.taxClearanceCertificate?.[0] ? await this.awsUpload.uploadFile(files.taxClearanceCertificate[0].path, 'driver-documents') : undefined,
      thirdPartyInsurance: files.thirdPartyInsurance?.[0] ? await this.awsUpload.uploadFile(files.thirdPartyInsurance[0].path, 'driver-documents') : undefined,
      powerOfAttorney: files.powerOfAttorney?.[0] ? await this.awsUpload.uploadFile(files.powerOfAttorney[0].path, 'driver-documents') : undefined,
    };

    // Upsert document record
const driverDocuments = await this.prisma.driverDocuments.upsert({
  where: { driverId },
  update: {
    ...uploadedFiles, // update can accept undefined
  },
  create: {
    driverId,
    vehicleTitle: uploadedFiles.vehicleTitle ?? '',
    driverLicense: uploadedFiles.driverLicense ?? '',
    governmentID: uploadedFiles.governmentID ?? '',
    taxClearanceCertificate: uploadedFiles.taxClearanceCertificate ?? '',
    thirdPartyInsurance: uploadedFiles.thirdPartyInsurance ?? '',
    powerOfAttorney: uploadedFiles.powerOfAttorney ?? '',
  },
});


    return {
      message: 'Driver documents uploaded successfully.',
      driverDocuments,
    };
  }
  

  // async sendHiToTripService() {
  //   console.log('Sending "hi" to Trip Service...');
  //   await firstValueFrom(this.tripClient.emit('say.hi', { message: 'hi' }));
  //   return { ok: true, message: 'Sent "hi" to Trip Service' };
  // }

  async getDriverCredits(driverId: string, page = 1, limit = 10) {
    // ✅ Verify driver exists
    const driverExists = await this.prisma.driverInfo.findUnique({
      where: { id: driverId },
      select: { id: true },
    });
    if (!driverExists) throw new NotFoundException('Driver not found.');

    const skip = (page - 1) * limit;

    // ✅ Fetch paginated credits
    const [credits, total] = await Promise.all([
      this.prisma.credit.findMany({
        where: { driverId },
        orderBy: { depositedAt: 'desc' },
        skip,
        take: limit,
        select: {
          id: true,
          amount: true,
          recipientAccount: true,
          attachment: true,
          depositedAt: true,
        },
      }),
      this.prisma.credit.count({ where: { driverId } }),
    ]);

    const totalPages = Math.ceil(total / limit);

    // ✅ Final output format
    return {
      pagination: {
        total,
        page,
        totalPages,
      },
      credits,
    };
  }



   async topUpCredit(
    driverId: string,
    amount: number,
    recipientAccount: string,
    attachment?: Express.Multer.File,
  ) {
    // ✅ Verify driver exists
    const driver = await this.prisma.driverInfo.findUnique({
      where: { id: driverId },
    });
    if (!driver) throw new NotFoundException('Driver not found.');

    // ✅ Upload attachment if provided
    let attachmentUrl: string | null = null;
    if (attachment) {
      attachmentUrl = await this.awsUpload.uploadFile(attachment.path, 'driver-credits');
    }

    // ✅ Create credit record
    const credit = await this.prisma.credit.create({
      data: {
        driverId,
        amount,
        recipientAccount,
        attachment: attachmentUrl || '',
        depositedAt: new Date(),
      },
      select: {
        id: true,
        amount: true,
        recipientAccount: true,
        attachment: true,
        depositedAt: true,
      },
    });

    // ✅ Update driver balance
    await this.prisma.driverInfo.update({
      where: { id: driverId },
      data: { balance: { increment: amount } },
    });

    return {
      ok: true,
      message: 'Credit top-up successful.',
      credit,
    };
  }





    async getDriverPenalties(driverId: string, page = 1, limit = 10) {
    // ✅ Ensure driver exists
    const driverExists = await this.prisma.driverInfo.findUnique({
      where: { id: driverId },
      select: { id: true },
    });

    if (!driverExists) throw new NotFoundException('Driver not found.');

    const offset = (page - 1) * limit;

    const [penalties, total] = await Promise.all([
      this.prisma.penalty.findMany({
        where: { driverId },
        orderBy: { createdAt: 'desc' },
        skip: offset,
        take: limit,
        select: {
          id: true,
          title: true,
          description: true,
          startAt: true,
          endAt: true,
        },
      }),
      this.prisma.penalty.count({ where: { driverId } }),
    ]);

    const totalPages = Math.ceil(total / limit);

    return {
      penalties,
      total,
      pagination: {
        total,
        page,
        totalPages,
      },
    };
  }




  //  async createPenalty(
  //   driverId: string,
  //   {
  //     type,
  //     title,
  //     description,
  //     startAt,
  //     endAt,
  //   }: {
  //     type: 'suspension' | 'termination';
  //     title: string;
  //     description: string;
  //     startAt: Date;
  //     endAt?: Date;
  //   },
  // ) {
  //   // ✅ Ensure driver exists
  //   const driver = await this.prisma.driverInfo.findUnique({ where: { id: driverId } });
  //   if (!driver) throw new NotFoundException('Driver not found.');

  //   // ✅ Validate that `endAt` is provided for suspension
  //   if (type === 'suspension' && !endAt) {
  //     throw new BadRequestException('Suspension must include an end date.');
  //   }

  //   const penalty = await this.prisma.penalty.create({
  //     data: {
  //       driverId,
  //       type,
  //       title,
  //       description,
  //       startAt,
  //       endAt: endAt ?? null,
  //     },
  //     select: {
  //       id: true,
  //       driverId: true,
  //       type: true,
  //       title: true,
  //       description: true,
  //       startAt: true,
  //       endAt: true,
  //       createdAt: true,
  //     },
  //   });

  //   return {
  //     ok: true,
  //     message: `Driver penalized successfully (${type}).`,
  //     penalty,
  //   };
  // }






  
  
  
  async getPendingDrivers(params: {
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

    const where: any = {};
    if (status) where.status = status;
    if (productionYear || seatCount) {
      where.vehicleInfo = {};
      if (productionYear) where.vehicleInfo.productionYear = productionYear;
      if (seatCount) where.vehicleInfo.seatCount = seatCount;
    }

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





  async reverseDriverRejection(driverId: string) {
  // Find driver with status 'rejected'
  const driver = await this.prisma.driverInfo.findFirst({
    where: { id: driverId, status: 'rejected' },
  });

  if (!driver) {
    throw new NotFoundException('Driver not found or not in rejected status.');
  }

  // Update status back to 'completed' and clear rejection reason
  const updatedDriver = await this.prisma.driverInfo.update({
    where: { id: driverId },
    data: {
      status: 'completed',
      rejectionReason: null,
    },
  });

  return {
    ok: true,
    message: 'Driver rejection has been reversed.',
    driverId: updatedDriver.id,
    status: updatedDriver.status,
  };
}






async exportPendingDriversToCsv(params: { status?: string; startDate?: string; endDate?: string }) {
  const { status, startDate, endDate } = params;

  const validStatuses = ['initialized', 'agreed', 'completed', 'rejected'];
  if (status && !validStatuses.includes(status)) {
    throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }

  const whereClauses: string[] = [];
  if (status) whereClauses.push(`di.status = '${status}'`);
  if (startDate && endDate) {
    whereClauses.push(`di."createdAt" BETWEEN '${startDate}' AND '${endDate}'`);
  } else if (startDate) {
    whereClauses.push(`di."createdAt" >= '${startDate}'`);
  } else if (endDate) {
    whereClauses.push(`di."createdAt" <= '${endDate}'`);
  }

  const whereClause = whereClauses.length ? `WHERE ${whereClauses.join(' AND ')}` : '';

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
    ${whereClause}
    GROUP BY di.id
    ORDER BY di."createdAt" ASC;
  `);

  if (!drivers.length) {
    throw new NotFoundException('No driver records found.');
  }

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

  const fileUrl = await this.awsCsvService.uploadCsv(headers, drivers, 'pending-driver-reports');

  return { url: fileUrl };
}



async getInactiveDrivers(params: {
  status?: string;
  productionYear?: number;
  seatCount?: number;
  page?: number;
  limit?: number;
}) {
  const { status, productionYear, seatCount, page = 1, limit = 10 } = params;

  const validStatuses = ['deleted', 'terminated'];
  if (status && !validStatuses.includes(status)) {
    throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }

  const offset = (page - 1) * limit;

  const where: any = {};
  if (status) where.status = status;
  if (productionYear || seatCount) {
    where.vehicleInfo = {};
    if (productionYear) where.vehicleInfo.productionYear = productionYear;
    if (seatCount) where.vehicleInfo.seatCount = seatCount;
  }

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



async exportInactiveDriversToCsv(params: { status?: 'deleted' | 'terminated'; startDate?: string; endDate?: string }) {
  const { status, startDate, endDate } = params;

  const validStatuses = ['deleted', 'terminated'];
  if (status && !validStatuses.includes(status)) {
    throw new BadRequestException(`Invalid status. Must be one of: ${validStatuses.join(', ')}`);
  }

  let whereClause = 'WHERE 1=1';
  if (status) whereClause += ` AND di.status = '${status}'`;
  if (startDate) whereClause += ` AND di."updatedAt" >= '${startDate}'`;
  if (endDate) whereClause += ` AND di."updatedAt" <= '${endDate}'`;

  const drivers = await this.prisma.$queryRawUnsafe<any>(`
    SELECT
      di.status,
      di."fullName" AS name,
      di."phoneNumber",
      di."emergencyPhoneNumber",
      di."driverLicenseNumber",
      di."balance" AS creditBalance,
      di."createdAt" AS registeredAt,
      di."updatedAt" AS updatedAt
    FROM "DriverInfo" di
    ${whereClause}
    ORDER BY di."updatedAt" ASC;
  `);

  if (!drivers.length) throw new Error('No inactive driver records found.');

  const headers = [
    { id: 'status', title: 'Status' },
    { id: 'name', title: 'Name' },
    { id: 'phoneNumber', title: 'Phone Number' },
    { id: 'emergencyPhoneNumber', title: 'Emergency Contact' },
    { id: 'driverLicenseNumber', title: 'License Number' },
    { id: 'creditBalance', title: 'Credit Balance' },
    { id: 'registeredAt', title: 'Registered At' },
    { id: 'updatedAt', title: 'Updated At' },
  ];

  const fileUrl = await this.awsCsvService.uploadCsv(headers, drivers, 'inactive-driver-reports');

  return { url: fileUrl };
}






async restoreDriver(driverId: string) {
  // Check if the driver exists and is in inactive status
  const driver = await this.prisma.driverInfo.findUnique({
    where: { id: driverId },
    select: { id: true, status: true },
  });

  if (!driver) {
    throw new NotFoundException('Driver not found.');
  }

  if (!['deleted', 'terminated'].includes(driver.status)) {
    throw new BadRequestException(`Driver is not inactive and cannot be restored.`);
  }

  // Update the driver status to 'active' and reset rejectionReason if any
  await this.prisma.driverInfo.update({
    where: { id: driverId },
    data: {
      status: 'active', // or 'completed' depending on your workflow
      rejectionReason: null,
      approvedAt: new Date(),
    },
  });

  return {
    ok: true,
    message: `Driver has been restored from ${driver.status} to active.`,
  };
}


}
