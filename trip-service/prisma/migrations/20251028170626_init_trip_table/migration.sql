/*
  Warnings:

  - You are about to drop the `Trip` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "public"."Trip";

-- CreateTable
CREATE TABLE "Trips" (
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

    CONSTRAINT "Trips_pkey" PRIMARY KEY ("id")
);
