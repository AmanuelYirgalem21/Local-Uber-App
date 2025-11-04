import { Injectable, ForbiddenException, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { firstValueFrom } from 'rxjs';
import { ClientProxy } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import dayjs from 'dayjs';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';





@Injectable()
export class TripsService {
  
  private readonly googleApiKey: string;
  private companyLat: number;
  private companyLng: number;


    constructor(
      @Inject('USER_SERVICE') private userClient: ClientProxy,
      private prisma: PrismaService,
      private readonly awsCsvService: AwsCsvService,
      private readonly configService: ConfigService) {
        const key = this.configService.get<string>('NEXT_PUBLIC_GOOGLE_MAPS_API_KEY');
        if (!key) {
          throw new Error('Google Maps API key is missing in environment variables');
        }
        this.googleApiKey = key; 
        
        const lat = this.configService.get<string>('COMPANY_LAT');
        const lng = this.configService.get<string>('COMPANY_LNG');
        if (!lat || !lng) {
          throw new Error('Company coordinates (COMPANY_LAT, COMPANY_LNG) missing in environment variables');
        }
        
        this.companyLat = parseFloat(lat);
        this.companyLng = parseFloat(lng);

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







//  async getActiveTrips(params: {
//     name?: string;
//     phoneNumber?: string;
//     page?: number;
//     limit?: number;
//   }) {
//     const { name, phoneNumber, page = 1, limit = 10 } = params;


//     const trips = await this.prisma.trips.findMany({
//       where: { status: 'inRoute' },
//       select: {
//         id: true,
//         driverId: true,
//         passengerPhoneNumber: true,
//         pickupAt: true,
//         lastLocation: true,
//       },
//     });

//     if (!trips.length) {
//       return { totalInRoute: 0, trips: [] };
//     }


//     let drivers: { driverId: string; phoneNumber: string; fullName: string }[] = [];

//     if (name || phoneNumber) {
//       const driverIdsToFilter = trips.map((t) => t.driverId);
//       drivers = await this.prisma.driverCopy.findMany({
//         where: {
//           driverId: { in: driverIdsToFilter },
//           ...(name && { fullName: { startsWith: name, mode: 'insensitive' } }),
//           ...(phoneNumber && { phoneNumber: { startsWith: phoneNumber } }),
//         },
//         select: { driverId: true, phoneNumber: true, fullName: true },
//       });
//     } else {
//       const driverIds = trips.map((t) => t.driverId);
//       drivers = await this.prisma.driverCopy.findMany({
//         where: { driverId: { in: driverIds } },
//         select: { driverId: true, phoneNumber: true, fullName: true },
//       });
//     }

//     if (!drivers.length) {
//       return { totalInRoute: 0, trips: [] };
//     }

//     const driverMap = new Map(drivers.map((d) => [d.driverId, d]));


//     const tripsWithDistance = trips
//       .map((trip) => {
//         const driver = driverMap.get(trip.driverId);
//         if (!driver || !trip.lastLocation) return null;

//         const { lat, lng } = trip.lastLocation as { lat: number; lng: number };
//         if (lat == null || lng == null) return null;

//         const distance = haversineDistance(this.companyLat, this.companyLng, lat, lng);

//         return {
//           id: trip.id,
//           driverId: trip.driverId,
//           passengerPhoneNumber: trip.passengerPhoneNumber,
//           pickupAt: trip.pickupAt,
//           phoneNumber: driver.phoneNumber,
//           fullName: driver.fullName,
//           lastLocation: { latitude: lat, longitude: lng },
//           distance,
//         };
//       })
//       .filter((trip): trip is NonNullable<typeof trip> => trip != null);


//     tripsWithDistance.sort((a, b) => a.distance - b.distance);


//     const startIndex = (page - 1) * limit;
//     const paginatedTrips = tripsWithDistance.slice(startIndex, startIndex + limit);

//     return {
//       totalInRoute: tripsWithDistance.length,
//       trips: paginatedTrips,
//     };
//   }





  // async getActiveTrips(params: {
  //   status?: string;
  //   name?: string;
  //   phoneNumber?: string;
  //   page?: number;
  //   limit?: number;
  // }) {
  //   const { status, name, phoneNumber, page = 1, limit = 10 } = params;
  //   const offset = (page - 1) * limit;

  //   // ✅ Inline query builder (previously getTripsWithDistanceQuery)
  //   const filters: string[] = [];
  //   if (status) filters.push(`t.status = '${status}'`);
  //   if (name) filters.push(`dc."fullName" ILIKE '${name}%'`);
  //   if (phoneNumber) filters.push(`dc."phoneNumber" ILIKE '${phoneNumber}%'`);

  //   const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

  //   const sql = `
  //     SELECT 
  //       t.id,
  //       t."driverId",
  //       t."passengerPhoneNumber",
  //       t."pickupAt",
  //       t."lastLocation",
  //       dc."fullName",
  //       dc."phoneNumber",
  //       haversine_distance(
  //           ${this.companyLat},
  //           ${this.companyLng},
  //           (t."lastLocation"->>'lat')::float,
  //           (t."lastLocation"->>'lng')::float
  //       ) AS distance
  //     FROM "Trips" t
  //     INNER JOIN "DriverCopy" dc ON t."driverId" = dc."driverId"
  //     ${whereClause}
  //     ORDER BY distance ASC
  //     LIMIT ${limit} OFFSET ${offset};
  //   `;

  //   const trips = await this.prisma.$queryRawUnsafe(sql);

  //   // ✅ Inline count logic (pagination total)
  //   let countQuery = 'SELECT COUNT(*) FROM "Trips" t';
  //   const countFilters: string[] = [];
  //   if (status) countFilters.push(`t.status = '${status}'`);
  //   if (countFilters.length) countQuery += ` WHERE ${countFilters.join(' AND ')}`;

  //   const totalResult = await this.prisma.$queryRawUnsafe<{ count: string }[]>(countQuery);
  //   const total = parseInt(totalResult[0]?.count || '0', 10);

  //   return {
  //     total,
  //     trips,
  //   };
  // }




async getActiveTrips(params: {
  status?: string;
  name?: string;
  phoneNumber?: string;
  page?: number;
  limit?: number;
  centerLat?: number;   // optional custom center
  centerLng?: number;
}) {
  const { status, name, phoneNumber, page = 1, limit = 10, centerLat, centerLng } = params;
  const offset = (page - 1) * limit;

  // Default to company center if not provided
  const lat = centerLat ?? this.companyLat;
  const lng = centerLng ?? this.companyLng;

  const filters: string[] = [];
  if (status) filters.push(`t.status = '${status}'`);
  if (name) filters.push(`dc."fullName" ILIKE '${name}%'`);
  if (phoneNumber) filters.push(`dc."phoneNumber" ILIKE '${phoneNumber}%'`);

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

  const sql = `
    SELECT 
      t.id,
      t."driverId",
      t."passengerPhoneNumber",
      t."pickupAt",
      t."lastLocation",
      dc."fullName",
      dc."phoneNumber",
      haversine_distance(
          ${lat},
          ${lng},
          (t."lastLocation"->>'lat')::float,
          (t."lastLocation"->>'lng')::float
      ) AS distance
    FROM "Trips" t
    INNER JOIN "DriverCopy" dc ON t."driverId" = dc."driverId"
    ${whereClause}
    ORDER BY distance ASC
    LIMIT ${limit} OFFSET ${offset};
  `;

  const trips = await this.prisma.$queryRawUnsafe(sql);

  // Count for pagination
  let countQuery = 'SELECT COUNT(*) FROM "Trips" t';
  const countFilters: string[] = [];
  if (status) countFilters.push(`t.status = '${status}'`);
  if (countFilters.length) countQuery += ` WHERE ${countFilters.join(' AND ')}`;

  const totalResult = await this.prisma.$queryRawUnsafe<{ count: string }[]>(countQuery);
  const total = parseInt(totalResult[0]?.count || '0', 10);

  return { total, trips };
}




   async getTripHistoryAdmin(params: {
    name?: string;
    phoneNumber?: string;
    status?: string;
    fareMin?: number;
    fareMax?: number;
    distanceMin?: number;
    distanceMax?: number;
    page?: number;
    limit?: number;
  }) {
    const {
      name,
      phoneNumber,
      status,
      fareMin,
      fareMax,
      distanceMin,
      distanceMax,
      page = 1,
      limit = 10,
    } = params;

    const offset = (page - 1) * limit;

    // Build filters
    const filters: string[] = [];
    if (status) filters.push(`t.status = '${status}'`);
    if (name) filters.push(`dc."fullName" ILIKE '${name}%'`);
    if (phoneNumber) filters.push(`dc."phoneNumber" ILIKE '${phoneNumber}%'`);
    if (fareMin !== undefined) filters.push(`t.fare >= ${fareMin}`);
    if (fareMax !== undefined) filters.push(`t.fare <= ${fareMax}`);
    if (distanceMin !== undefined) filters.push(`t.distance >= ${distanceMin}`);
    if (distanceMax !== undefined) filters.push(`t.distance <= ${distanceMax}`);

    const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

    // Main query
    const sql = `
      SELECT
        dc."fullName",
        t."passengerPhoneNumber",
        t."fare",
        t."distance",
        t."duration",
        t."pickupLocation",
        t."pickupAt",
        t."dropoffLocation",
        t."dropoffAt"
      FROM "Trips" t
      INNER JOIN "DriverCopy" dc ON t."driverId" = dc."driverId"
      ${whereClause}
      ORDER BY t."pickupAt" DESC
      LIMIT ${limit} OFFSET ${offset};
    `;

    const trips = await this.prisma.$queryRawUnsafe(sql);

    // Count for pagination
    const countSql = `
      SELECT COUNT(*)::int AS total
      FROM "Trips" t
      INNER JOIN "DriverCopy" dc ON t."driverId" = dc."driverId"
      ${whereClause};
    `;
    const totalResult = await this.prisma.$queryRawUnsafe<{ total: number }[]>(countSql);
    const total = totalResult[0]?.total || 0;

    return { total, trips };
  }









 async getTripDetail(tripId: string) {
    // Step 1: fetch trip + driver info
    const trip = await this.prisma.$queryRawUnsafe<any>(`
      SELECT
        t."id",
        dc."fullName",
        dc."phoneNumber",
        dc."status",
        t."passengerPhoneNumber",
        t."fare",
        t."distance",
        t."duration",
        t."pickupLocation",
        t."routePoints",
        t."dropoffLocation",
        t."driverId"
      FROM "Trips" t
      INNER JOIN "DriverCopy" dc ON t."driverId" = dc."driverId"
      WHERE t."id" = '${tripId}'
      LIMIT 1;
    `);

    if (!trip || !trip[0]) throw new Error('Trip not found');
    const tripData = trip[0];

    // Step 2: fetch extra driver info from user-service
    const userInfo = await firstValueFrom(
      this.userClient.send('get_driver_extra_info', { driverId: tripData.driverId }),
    );

    // Step 3: merge and return
    return {
      fullName: tripData.fullName,
      phoneNumber: tripData.phoneNumber,
      status: tripData.status,
      passengerPhoneNumber: tripData.passengerPhoneNumber,
      fare: tripData.fare,
      distance: tripData.distance,
      duration: tripData.duration,
      pickupLocation: tripData.pickupLocation,
      routePoints: tripData.routePoints,
      dropoffLocation: tripData.dropoffLocation,
      driverLicenseNumber: userInfo?.driverLicenseNumber,
      emergencyPhoneNumber: userInfo?.emergencyPhoneNumber,
      createdAt: userInfo?.createdAt,
    };
  }





 async exportTripHistoryToCSV(params: { startDate: string; endDate: string }) {
    const { startDate, endDate } = params;

    const trips = await this.prisma.$queryRawUnsafe<any>(`
      SELECT
        dc."fullName",
        t."passengerPhoneNumber",
        t."fare",
        t."distance",
        t."duration",
        t."pickupLocation",
        t."pickupAt",
        t."dropoffLocation",
        t."dropoffAt"
      FROM "Trips" t
      INNER JOIN "DriverCopy" dc ON t."driverId" = dc."driverId"
      WHERE t."pickupAt" BETWEEN '${startDate}' AND '${endDate}'
      ORDER BY t."pickupAt" ASC;
    `);

    const fileUrl = await this.awsCsvService.uploadCsv(
      [
        { id: 'fullName', title: 'Driver Name' },
        { id: 'passengerPhoneNumber', title: 'Passenger Phone' },
        { id: 'fare', title: 'Fare' },
        { id: 'distance', title: 'Distance (km)' },
        { id: 'duration', title: 'Duration (min)' },
        { id: 'pickupLocation', title: 'Pickup Location' },
        { id: 'pickupAt', title: 'Pickup Time' },
        { id: 'dropoffLocation', title: 'Dropoff Location' },
        { id: 'dropoffAt', title: 'Dropoff Time' },
      ],
      trips,
      'trip-history', // folder in S3
    );

    return { url: fileUrl };
  }







//   async getOnlineDrivers(params: {
//   name?: string;
//   phoneNumber?: string;
//   page?: number;
//   limit?: number;
// }) {
//   const { name, phoneNumber, page = 1, limit = 10 } = params;
//   const offset = (page - 1) * limit;

//   // ✅ Inline query generator
//   const filters: string[] = [`dc.state = 'online'`];
//   if (name) filters.push(`dc."fullName" ILIKE '${name}%'`);
//   if (phoneNumber) filters.push(`dc."phoneNumber" ILIKE '${phoneNumber}%'`);
//   const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

//   const sql = `
//     SELECT 
//       dc.id,
//       dc."driverId",
//       dc."fullName",
//       dc."phoneNumber",
//       dc."photo",
//       haversine_distance(
//           ${this.companyLat},
//           ${this.companyLng},
//           (dc."lastLocation"->>'lat')::float,
//           (dc."lastLocation"->>'lng')::float
//       ) AS distance
//     FROM "DriverCopy" dc
//     ${whereClause}
//     ORDER BY distance ASC
//     LIMIT ${limit} OFFSET ${offset};
//   `;

//   const drivers = await this.prisma.$queryRawUnsafe(sql);

//   // total count for pagination
//   let countQuery = `SELECT COUNT(*) FROM "DriverCopy" dc WHERE dc.state = 'online'`;
//   if (name) countQuery += ` AND dc."fullName" ILIKE '${name}%'`;
//   if (phoneNumber) countQuery += ` AND dc."phoneNumber" ILIKE '${phoneNumber}%'`;

//   const totalResult = await this.prisma.$queryRawUnsafe<{ count: string }[]>(countQuery);
//   const total = parseInt(totalResult[0]?.count || '0', 10);

//   return {
//     total,
//     drivers,
//   };
// }



}
