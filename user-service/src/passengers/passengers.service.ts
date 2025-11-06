import { Injectable,Inject, NotFoundException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { z } from 'zod';
import { BadRequestException } from '@nestjs/common';
import { firstValueFrom } from 'rxjs';
import { ConfigService } from '@nestjs/config';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { AwsUploadService } from 'src/common/utilities/aws-upload.service';
import { ClientProxy } from '@nestjs/microservices';

@Injectable()
export class PassengersService {
    constructor (        
            private readonly prisma: PrismaService,
            private readonly awsCsvService: AwsCsvService,
            private readonly awsUpload: AwsUploadService,
            private readonly configService: ConfigService ){}

    

    async getPassengers(params: {
  phoneNumber?: string;
  minTrips?: number;
  maxTrips?: number;
  ltTrips?: number;
  gtTrips?: number;
  minSpent?: number;
  maxSpent?: number;
  ltSpent?: number;
  gtSpent?: number;
  page?: number;
  limit?: number;
}) {
  const {
    phoneNumber,
    minTrips,
    maxTrips,
    ltTrips,
    gtTrips,
    minSpent,
    maxSpent,
    ltSpent,
    gtSpent,
    page = 1,
    limit = 10,
  } = params;

  const offset = (page - 1) * limit;

  const where: any = {};

  if (phoneNumber) where.phoneNumber = { contains: phoneNumber };

  if (minTrips !== undefined || maxTrips !== undefined || ltTrips !== undefined || gtTrips !== undefined) {
    where.totalTrips = {};
    if (minTrips !== undefined) where.totalTrips.gte = minTrips;
    if (maxTrips !== undefined) where.totalTrips.lte = maxTrips;
    if (ltTrips !== undefined) where.totalTrips.lt = ltTrips;
    if (gtTrips !== undefined) where.totalTrips.gt = gtTrips;
  }

  if (minSpent !== undefined || maxSpent !== undefined || ltSpent !== undefined || gtSpent !== undefined) {
    where.totalSpent = {};
    if (minSpent !== undefined) where.totalSpent.gte = minSpent;
    if (maxSpent !== undefined) where.totalSpent.lte = maxSpent;
    if (ltSpent !== undefined) where.totalSpent.lt = ltSpent;
    if (gtSpent !== undefined) where.totalSpent.gt = gtSpent;
  }

  const [passengers, total] = await Promise.all([
    this.prisma.passenger.findMany({
      where,
      skip: offset,
      take: limit,
      orderBy: { firstTripAt: 'desc' },
      select: {
        id: true,
        phoneNumber: true,
        totalTrips: true,
        totalSpent: true,
        firstTripAt: true,
        lastTripAt: true,
      },
    }),
    this.prisma.passenger.count({ where }),
  ]);

  return {
    total,
    page,
    totalPages: Math.ceil(total / limit),
    passengers,
  };
}






async exportPassengersToCsv(params: {
  firstTripOn?: string;
  lastTripOn?: string;
  startDate?: string;
  endDate?: string;
}) {
  const { firstTripOn, lastTripOn, startDate, endDate } = params;

  const filters: string[] = [];

  if (firstTripOn) filters.push(`"firstTripAt"::date = '${firstTripOn}'`);
  if (lastTripOn) filters.push(`"lastTripAt"::date = '${lastTripOn}'`);
  if (startDate) filters.push(`"firstTripAt" >= '${startDate}'`);
  if (endDate) filters.push(`"lastTripAt" <= '${endDate}'`);

  const whereClause = filters.length ? `WHERE ${filters.join(' AND ')}` : '';

  const passengers = await this.prisma.$queryRawUnsafe<any>(`
    SELECT
      id,
      "phoneNumber",
      "totalTrips",
      "totalSpent",
      "firstTripAt",
      "lastTripAt"
    FROM "Passenger"
    ${whereClause}
    ORDER BY "firstTripAt" DESC;
  `);

  if (!passengers.length) throw new Error('No passenger records found.');

  const headers = [
    { id: 'id', title: 'ID' },
    { id: 'phoneNumber', title: 'Phone Number' },
    { id: 'totalTrips', title: 'Total Trips' },
    { id: 'totalSpent', title: 'Total Spent' },
    { id: 'firstTripAt', title: 'First Trip At' },
    { id: 'lastTripAt', title: 'Last Trip At' },
  ];

  const fileUrl = await this.awsCsvService.uploadCsv(headers, passengers, 'passenger-reports');

  return { url: fileUrl };
}

}
