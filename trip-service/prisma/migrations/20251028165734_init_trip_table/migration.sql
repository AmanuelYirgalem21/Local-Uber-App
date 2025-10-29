-- CreateEnum
CREATE TYPE "TripStatus" AS ENUM ('done', 'inRoute');

-- CreateTable
CREATE TABLE "Trip" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "passengerPhoneNumber" VARCHAR(13) NOT NULL,
    "status" "TripStatus" NOT NULL DEFAULT 'inRoute',
    "fare" DECIMAL,
    "distance" DECIMAL,
    "duration_minutes" INTEGER,
    "pickupLocation" VARCHAR(255) NOT NULL,
    "pickupAt" TIMESTAMP(3) NOT NULL,
    "routePoints" JSONB,
    "dropoffLocation" VARCHAR(255),
    "dropoffAt" TIMESTAMP(3),

    CONSTRAINT "Trip_pkey" PRIMARY KEY ("id")
);
