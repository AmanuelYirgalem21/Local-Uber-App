import { Injectable, ForbiddenException, Inject, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import { firstValueFrom } from 'rxjs';
import { ClientProxy } from '@nestjs/microservices';
import { ConfigService } from '@nestjs/config';
import axios from 'axios';
import dayjs from 'dayjs';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';
import { z } from 'zod';

@Injectable()
export class RatesService {
    constructor(      
          private prisma: PrismaService,
          private readonly awsCsvService: AwsCsvService,
          private readonly configService: ConfigService ){}

    async getRates() {
    const rates = await this.prisma.rates.findMany({
      orderBy: { createdAt: 'asc' }, // optional, sort by creation date
    });

    return rates.map((r) => ({
      id: r.id,
      type: r.type,
      startTime: r.startTime,
      endTime: r.endTime,
      minimumFare: r.minimumFare,
      maximumFare: r.maximumFare,
      flagDownFee: r.flagDownFee,
      perKmFee: r.perKmFee,
      perMinFee: r.perMinFee,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
    }));
  }

  
  // async updateRate(id: string, body: any) {
  //   const rate = await this.prisma.rates.findUnique({ where: { id } });
  //   if (!rate) throw new NotFoundException('Rate not found');

  //   const { type, startTime, endTime, minimumFare, maximumFare, flagDownFee, perKmFee, perMinFee } = body;

  //   if (!type || !minimumFare || !maximumFare || !flagDownFee || !perKmFee || !perMinFee) {
  //     throw new BadRequestException('Missing required fields');
  //   }

  //   // Validate startTime/endTime for regular/night
  //   if ((type === 'regular' || type === 'night') && (!startTime || !endTime)) {
  //     throw new BadRequestException('startTime and endTime are required for regular and night rates');
  //   }

  //   const updatedRate = await this.prisma.rates.update({
  //     where: { id },
  //     data: {
  //       type,
  //       startTime: startTime ?? rate.startTime,
  //       endTime: endTime ?? rate.endTime,
  //       minimumFare,
  //       maximumFare,
  //       flagDownFee,
  //       perKmFee,
  //       perMinFee,
  //     },
  //   });

  //   return updatedRate;
  // }



   async updateRate(id: string, body: any) {
    const rate = await this.prisma.rates.findUnique({ where: { id } });
    if (!rate) throw new NotFoundException('Rate not found');

    const { type, startTime, endTime, minimumFare, maximumFare, flagDownFee, perKmFee, perMinFee } = body;

    if (!type || !minimumFare || !maximumFare || !flagDownFee || !perKmFee || !perMinFee) {
      throw new BadRequestException('Missing required fields');
    }

    if ((type === 'regular' || type === 'night') && (!startTime || !endTime)) {
      throw new BadRequestException('startTime and endTime are required for regular and night rates');
    }

    // 1️⃣ Update the current rate
    const updatedRate = await this.prisma.rates.update({
      where: { id },
      data: {
        type,
        startTime: startTime ?? rate.startTime,
        endTime: endTime ?? rate.endTime,
        minimumFare,
        maximumFare,
        flagDownFee,
        perKmFee,
        perMinFee,
      },
    });

    // 2️⃣ If type is night or regular → adjust the other automatically
    if (type === 'night' || type === 'regular') {
      const otherType = type === 'night' ? 'regular' : 'night';

      // Derive opposite time range automatically
      const newStart = endTime;
      const newEnd = startTime;

      await this.prisma.rates.updateMany({
        where: { type: otherType },
        data: {
          startTime: newStart,
          endTime: newEnd,
        },
      });
    }

    return {
      message: `${type} rate updated successfully`,
      updatedRate,
    };
  }

}
