-- AlterTable
ALTER TABLE "DriverInfo" ADD COLUMN     "Balance" DECIMAL(65,30) NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "Passenger" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "photo" TEXT,
    "totalTrips" INTEGER NOT NULL DEFAULT 0,
    "totalSpent" DOUBLE PRECISION NOT NULL DEFAULT 0.0,
    "firstTripAt" TIMESTAMP(3),
    "lastTripAt" TIMESTAMP(3),

    CONSTRAINT "Passenger_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Passenger_phoneNumber_key" ON "Passenger"("phoneNumber");
