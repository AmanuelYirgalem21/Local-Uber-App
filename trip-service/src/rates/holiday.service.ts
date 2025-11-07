import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import fetch from 'node-fetch';
import { ConfigService } from '@nestjs/config';
import { AwsCsvService } from 'src/common/utilities/aws-csv.service';


@Injectable()
export class HolidayService {
    constructor(      
          private prisma: PrismaService,
          private readonly awsCsvService: AwsCsvService,
          private readonly configService: ConfigService ){}

  // 🟢 Fetch holidays from Google's Ethiopian public calendar
//   async fetchAndStoreEthiopianHolidays(year: number) {
//     if (!year || year < 2000) {
//       throw new Error('Please provide a valid year');
//     }

//     // Official Ethiopian Holidays calendar (public, no API key needed)
//     const calendarId = 'en.et.official%23holiday@group.v.calendar.google.com';
//     const timeMin = `${year}-01-01T00:00:00Z`;
//     const timeMax = `${year}-12-31T23:59:59Z`;

//     const url = `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?timeMin=${timeMin}&timeMax=${timeMax}`;

//     const response = await fetch(url);
//     if (!response.ok) {
//       const err = await response.text();
//       throw new Error(`Failed to fetch holidays: ${err}`);
//     }

//     const data = (await response.json()) as any;
//     const holidays = (data.items || [])
//       .filter((i) => i.start?.date && i.summary)
//       .map((i) => ({
//         date: new Date(i.start.date),
//         name: i.summary,
//       }));

// for (const h of holidays) {
//   const existing = await this.prisma.holiday.findFirst({
//     where: { date: h.date },
//   });

//   if (existing) {
//     await this.prisma.holiday.update({
//       where: { id: existing.id },
//       data: { name: h.name },
//     });
//   } else {
//     await this.prisma.holiday.create({
//       data: { date: h.date, name: h.name },
//     });
//   }
// }


//     return {
//       ok: true,
//       message: `Fetched and stored ${holidays.length} Ethiopian holidays for ${year}`,
//     };
//   }


  async fetchAndStoreEthiopianHolidays(year: number) {
    if (!year || year < 2000) {
      throw new Error('Please provide a valid year');
    }

    // Get API key from .env
    const apiKey = this.configService.get<string>('GOOGLE_CALENDAR_API_KEY');
    if (!apiKey) throw new Error('Google Calendar API key is missing');

    const calendarId = 'en.et.official%23holiday@group.v.calendar.google.com';
    const timeMin = `${year}-01-01T00:00:00Z`;
    const timeMax = `${year}-12-31T23:59:59Z`;

    const url = `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?timeMin=${timeMin}&timeMax=${timeMax}&key=${apiKey}`;

    const response = await fetch(url);
    if (!response.ok) {
      const err = await response.text();
      throw new Error(`Failed to fetch holidays: ${err}`);
    }

    const data = (await response.json()) as any;
    const holidays = (data.items || [])
      .filter((item) => item.start?.date && item.summary)
      .map((item) => ({
        date: new Date(item.start.date),
        name: item.summary,
      }));

    for (const h of holidays) {
      const existing = await this.prisma.holiday.findFirst({
        where: { date: h.date },
      });

      if (existing) {
        await this.prisma.holiday.update({
          where: { id: existing.id },
          data: { name: h.name },
        });
      } else {
        await this.prisma.holiday.create({
          data: { date: h.date, name: h.name },
        });
      }
    }

    return {
      ok: true,
      message: `Fetched and stored ${holidays.length} Ethiopian holidays for ${year}`,
    };
  }







  async getAllHolidays() {
    return this.prisma.holiday.findMany({
      orderBy: { date: 'asc' },
    });
  }





async addCustomHoliday(date: string, name: string) {
    if (!date || !name) {
      throw new BadRequestException('Both date and name are required');
    }

    const holidayDate = new Date(date);
    if (isNaN(holidayDate.getTime())) {
      throw new BadRequestException('Invalid date format');
    }

    const created = await this.prisma.holiday.create({
      data: {
        date: holidayDate,
        name,
      },
    });

    return created;
  }



async deleteHolidayById(id: string) {
    if (!id) throw new BadRequestException('Holiday ID is required');

    const holiday = await this.prisma.holiday.findUnique({ where: { id } });
    if (!holiday) throw new NotFoundException('Holiday not found');

    await this.prisma.holiday.delete({ where: { id } });

    return { ok: true, message: 'Holiday deleted successfully' };
  }
}
