import { PrismaClient, RateType } from '@prisma/client';

const prisma = new PrismaClient();

async function main() {
  const rates = [
    {
      type: 'regular' as RateType,
      startTime: new Date('1970-01-01T06:00:00Z'),
      endTime: new Date('1970-01-01T22:00:00Z'),
      minimumFare: 50,
      maximumFare: 1000,
      flagDownFee: 20,
      perKmFee: 10,
      perMinFee: 2,
    },
    {
      type: 'night' as RateType,
      startTime: new Date('1970-01-01T22:00:00Z'),
      endTime: new Date('1970-01-01T06:00:00Z'),
      minimumFare: 60,
      maximumFare: 1200,
      flagDownFee: 25,
      perKmFee: 12,
      perMinFee: 3,
    },
    {
      type: 'holiday' as RateType,
      startTime: new Date('1970-01-01T00:00:00Z'),
      endTime: new Date('1970-01-01T23:59:59Z'),
      minimumFare: 70,
      maximumFare: 1500,
      flagDownFee: 30,
      perKmFee: 15,
      perMinFee: 4,
    },
  ];

  for (const rate of rates) {
    await prisma.rates.upsert({
      where: { type: rate.type },
      update: rate,
      create: rate,
    });
  }

  console.log('Rates seeded successfully!');
}

main()
  .catch((e) => console.error(e))
  .finally(() => prisma.$disconnect());
