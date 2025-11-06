import { Injectable, BadRequestException } from '@nestjs/common';
import { PrismaService } from 'src/prisma/prisma.service';
import dayjs from 'dayjs';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';
import { EthiopicDate } from 'ethiopic-date'; 


dayjs.extend(utc);
dayjs.extend(timezone);

@Injectable()
export class EarningsService {
  constructor(private readonly prisma: PrismaService) {}

  // async getEarnings(
  //   driverId: string,
  //   type: 'today' | 'weekly' | 'monthly' | 'annual' | 'custom',
  //   startDate?: string,
  //   endDate?: string,
  // ) {
  //   let start: Date;
  //   let end: Date;

  //   const now = dayjs();

  //   switch (type) {
  //     case 'today':
  //       start = now.startOf('day').toDate();
  //       end = now.endOf('day').toDate();
  //       break;
  //     case 'weekly':
  //       start = now.startOf('week').toDate();
  //       end = now.endOf('week').toDate();
  //       break;
  //     case 'monthly':
  //       start = now.startOf('month').toDate();
  //       end = now.endOf('month').toDate();
  //       break;
  //     case 'annual':
  //       start = now.startOf('year').toDate();
  //       end = now.endOf('year').toDate();
  //       break;
  //     case 'custom':
  //       if (!startDate || !endDate) {
  //         throw new BadRequestException('Start and end date are required for custom range');
  //       }
  //       start = dayjs(startDate).startOf('day').toDate();
  //       end = dayjs(endDate).endOf('day').toDate();
  //       break;
  //     default:
  //       throw new BadRequestException('Invalid earnings type');
  //   }

  //   // Fetch trips
  //   const trips = await this.prisma.trips.findMany({
  //     where: {
  //       driverId,
  //       status: 'done',
  //       dropoffAt: { gte: start, lte: end },
  //     },
  //     orderBy: { dropoffAt: 'asc' },
  //     select: {
  //       fare: true,
  //       dropoffAt: true,
  //     },
  //   });

  //   if (!trips.length) {
  //     return {
  //       totalEarnings: '0.00 br.',
  //       totalTrips: 0,
  //       summary: [],
  //       period: {
  //         start: dayjs(start).format('MMM DD, YYYY'),
  //         end: dayjs(end).format('MMM DD, YYYY'),
  //       },
  //       message: 'No trips found for this period.',
  //     };
  //   }

  //   const totalTrips = trips.length;
  //   const totalEarnings = trips.reduce((sum, t) => sum + Number(t.fare || 0), 0);

  //   let summary;

  //   if (type === 'today') {
  //     summary = trips.map(trip => ({
  //       time: dayjs(trip.dropoffAt).format('h:mm A'),
  //       fare: `${Number(trip.fare).toFixed(2)} br.`,
  //     }));
  //   } else {
  //     const grouped = trips.reduce((acc, trip) => {
  //       const date = dayjs(trip.dropoffAt).format('MMM DD, YYYY');
  //       acc[date] = (acc[date] || 0) + Number(trip.fare || 0);
  //       return acc;
  //     }, {} as Record<string, number>);

  //     summary = Object.entries(grouped).map(([date, fare]) => ({
  //       date,
  //       fare: `${fare.toFixed(2)} br.`,
  //     }));
  //   }

  //   return {
  //     totalEarnings: `${totalEarnings.toFixed(2)} br.`,
  //     totalTrips,
  //     period: {
  //       start: dayjs(start).format('MMM DD, YYYY'),
  //       end: dayjs(end).format('MMM DD, YYYY'),
  //     },
  //     summary,
  //   };
  // }


    async getEarnings(
    driverId: string,
    type: 'today' | 'weekly' | 'monthly' | 'annual' | 'custom',
    startDate?: string,
    endDate?: string,
  ) {
    let start: Date;
    let end: Date;

    const now = new Date();
    const today = new EthiopicDate(now);

    switch (type) {
      case 'today':
        start = today.toGregorianDate(); // start of today
        end = dayjs(start).endOf('day').toDate();
        break;

      case 'weekly': {
        // Ethiopian week starts on Monday
        const dayOfWeek = today.getDay(); // 1=Monday ... 7=Sunday
        const startOfWeek = today.add(-dayOfWeek + 1, 'days'); 
        start = startOfWeek.toGregorianDate();
        end = dayjs(start).add(6, 'day').endOf('day').toDate();
        break;
      }

      case 'monthly': {
        const startOfMonth = new EthiopicDate(today.getYear(), today.getMonth(), 1);
        start = startOfMonth.toGregorianDate();
        // last day of month
        const endOfMonth = new EthiopicDate(today.getYear(), today.getMonth(), startOfMonth.getMonthLength());
        end = dayjs(endOfMonth.toGregorianDate()).endOf('day').toDate();
        break;
      }

      case 'annual': {
        const startOfYear = new EthiopicDate(today.getYear(), 1, 1);
        start = startOfYear.toGregorianDate();
        const endOfYear = new EthiopicDate(today.getYear(), 13, 5); // 13th month usually 5 days
        end = dayjs(endOfYear.toGregorianDate()).endOf('day').toDate();
        break;
      }

      case 'custom':
        if (!startDate || !endDate) {
          throw new BadRequestException('Start and end date are required for custom range');
        }
        start = dayjs(startDate).startOf('day').toDate();
        end = dayjs(endDate).endOf('day').toDate();
        break;

      default:
        throw new BadRequestException('Invalid earnings type');
    }

    // Fetch trips
    const trips = await this.prisma.trips.findMany({
      where: {
        driverId,
        status: 'done',
        dropoffAt: { gte: start, lte: end },
      },
      orderBy: { dropoffAt: 'asc' },
      select: {
        fare: true,
        dropoffAt: true,
      },
    });

    if (!trips.length) {
      return {
        totalEarnings: '0.00 br.',
        totalTrips: 0,
        summary: [],
        period: {
          start: dayjs(start).format('MMM DD, YYYY'),
          end: dayjs(end).format('MMM DD, YYYY'),
        },
        message: 'No trips found for this period.',
      };
    }

    const totalTrips = trips.length;
    const totalEarnings = trips.reduce((sum, t) => sum + Number(t.fare || 0), 0);

    let summary;

    if (type === 'today') {
      summary = trips.map(trip => ({
        time: dayjs(trip.dropoffAt).format('h:mm A'),
        fare: `${Number(trip.fare).toFixed(2)} br.`,
      }));
    } else {
      const grouped = trips.reduce((acc, trip) => {
        const date = dayjs(trip.dropoffAt).format('MMM DD, YYYY');
        acc[date] = (acc[date] || 0) + Number(trip.fare || 0);
        return acc;
      }, {} as Record<string, number>);

      summary = Object.entries(grouped).map(([date, fare]) => ({
        date,
        fare: `${fare.toFixed(2)} br.`,
      }));
    }

    return {
      totalEarnings: `${totalEarnings.toFixed(2)} br.`,
      totalTrips,
      period: {
        start: dayjs(start).format('MMM DD, YYYY'),
        end: dayjs(end).format('MMM DD, YYYY'),
      },
      summary,
    };
  }













  
  async getDriverEarnings(driverId: string) {
  const now = new Date();

  // 1️⃣ Compute period start dates
  const weeklyStart = new Date();
  weeklyStart.setDate(now.getDate() - 7);

  const monthlyStart = new Date(now.getFullYear(), now.getMonth(), 1);

  const quarterStartMonth = Math.floor(now.getMonth() / 3) * 3;
  const quarterlyStart = new Date(now.getFullYear(), quarterStartMonth, 1);

  const annuallyStart = new Date(now.getFullYear(), 0, 1);

  // 2️⃣ Fetch all completed trips for this driver
  const trips = await this.prisma.trips.findMany({
    where: {
      driverId,
      status: 'done',
    },
    orderBy: { pickupAt: 'desc' },
    select: {
      id: true,
      passengerPhoneNumber: true,
      fare: true,
      distance: true,
      duration: true,
      pickupAt: true,
      dropoffAt: true,
    },
  });

  // 3️⃣ Helper to sum fares within a date range
  const sumFare = (start: Date) =>
    trips
      .filter((t) => t.pickupAt >= start)
      .reduce((sum, t) => sum + Number(t.fare || 0), 0);

  // 4️⃣ Compute earnings
  const earnings = {
    weekly: sumFare(weeklyStart),
    monthly: sumFare(monthlyStart),
    quarterly: sumFare(quarterlyStart),
    annually: sumFare(annuallyStart),
  };

  // 5️⃣ Return detailed trips + summary earnings
  return {
    earnings,
    totalTrips: trips.length,
    trips,
  };
}
}
