-- CreateEnum
CREATE TYPE "DeviceState" AS ENUM ('offline', 'online');

-- CreateTable
CREATE TABLE "DriverCopy" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "fullName" VARCHAR(100) NOT NULL,
    "photo" VARCHAR(255) NOT NULL,
    "state" "DeviceState" NOT NULL DEFAULT 'offline',

    CONSTRAINT "DriverCopy_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DriverCopy_driverId_deviceId_key" ON "DriverCopy"("driverId", "deviceId");
