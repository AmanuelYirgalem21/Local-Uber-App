/*
  Warnings:

  - You are about to drop the `Fares` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "public"."Fares";

-- CreateTable
CREATE TABLE "Rates" (
    "id" TEXT NOT NULL,
    "type" "FareType" NOT NULL,
    "startTime" TIME NOT NULL,
    "endTime" TIME NOT NULL,
    "minimumFare" DECIMAL(10,2) NOT NULL,
    "maximumFare" DECIMAL(10,2) NOT NULL,
    "flagDownFee" DECIMAL(10,2) NOT NULL,
    "perKmFee" DECIMAL(10,2) NOT NULL,
    "perMinFee" DECIMAL(10,2) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Rates_pkey" PRIMARY KEY ("id")
);
