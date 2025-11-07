// // fetch-holidays-cli.ts
// import 'dotenv/config';
// import { PrismaClient } from '@prisma/client';
// import fetch from 'node-fetch';

// const prisma = new PrismaClient();

// async function fetchAndStoreEthiopianHolidays(year: number) {
//   if (!year || year < 2000) {
//     throw new Error('Please provide a valid year');
//   }

//   const apiKey = process.env.GOOGLE_CALENDAR_API_KEY;
//   if (!apiKey) throw new Error('Google Calendar API key is missing in .env');

//   const calendarId = 'en.et.official%23holiday@group.v.calendar.google.com';
//   const timeMin = `${year}-01-01T00:00:00Z`;
//   const timeMax = `${year}-12-31T23:59:59Z`;

//   const url = `https://www.googleapis.com/calendar/v3/calendars/${calendarId}/events?timeMin=${timeMin}&timeMax=${timeMax}&key=${apiKey}`;

//   console.log(`Fetching Ethiopian holidays for ${year}...`);
//   const response = await fetch(url);
//   if (!response.ok) {
//     const err = await response.text();
//     throw new Error(`Failed to fetch holidays: ${err}`);
//   }

//   const data = (await response.json()) as any;
//   const holidays = (data.items || [])
//     .filter((item) => item.start?.date && item.summary)
//     .map((item) => ({
//       date: new Date(item.start.date),
//       name: item.summary,
//     }));

//   for (const h of holidays) {
//     const existing = await prisma.holiday.findFirst({ where: { date: h.date } });

//     if (existing) {
//       await prisma.holiday.update({ where: { id: existing.id }, data: { name: h.name } });
//     } else {
//       await prisma.holiday.create({ data: { date: h.date, name: h.name } });
//     }
//   }

//   console.log(`✅ Stored ${holidays.length} holidays for ${year}`);
// }

// async function main() {
//   const yearArg = process.argv[2];
//   if (!yearArg) {
//     console.error('Usage: ts-node fetch-holidays-cli.ts <year>');
//     process.exit(1);
//   }
//   const year = parseInt(yearArg, 10);

//   try {
//     await fetchAndStoreEthiopianHolidays(year);
//   } catch (err: any) {
//     console.error(err.message || err);
//   } finally {
//     await prisma.$disconnect();
//   }
// }

// main();
import 'dotenv/config'; // automatically loads .env or .env.development if you specify
import fetch from 'node-fetch';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

// If your file is named .env.development
import * as dotenv from 'dotenv';
dotenv.config({ path: '.env.development' });

async function fetchAndStoreEthiopianHolidays(year: number) {
  if (!year || year < 2000) throw new Error('Please provide a valid year');

  const apiKey = process.env.GOOGLE_CALENDAR_API_KEY;
  if (!apiKey) throw new Error('GOOGLE_CALENDAR_API_KEY not found in env');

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
    .filter((i) => i.start?.date && i.summary)
    .map((i) => ({ date: new Date(i.start.date), name: i.summary }));

  for (const h of holidays) {
    const existing = await prisma.holiday.findFirst({ where: { date: h.date } });
    if (existing) {
      await prisma.holiday.update({ where: { id: existing.id }, data: { name: h.name } });
    } else {
      await prisma.holiday.create({ data: { date: h.date, name: h.name } });
    }
  }

  console.log(`Fetched and stored ${holidays.length} Ethiopian holidays for ${year}`);
}

// Get year from command line
const year = parseInt(process.argv[2]);
if (!year) {
  console.error('Usage: ts-node src/rates/fetch-holidays-cli.ts <year>');
  process.exit(1);
}

fetchAndStoreEthiopianHolidays(year)
  .then(() => prisma.$disconnect())
  .catch((err) => {
    console.error(err);
    prisma.$disconnect();
  });



  // npx ts-node src/rates/fetch-holidays-cli.ts 2025


  // psql "postgresql://postgres:1234@localhost:5432/trip_service_db"


  // SELECT * FROM "Holiday" ORDER BY date ASC;
