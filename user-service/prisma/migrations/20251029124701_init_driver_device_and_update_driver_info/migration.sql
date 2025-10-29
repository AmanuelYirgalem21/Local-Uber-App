/*
  Warnings:

  - You are about to drop the column `activeDevices` on the `DriverInfo` table. All the data in the column will be lost.
  - You are about to drop the column `state` on the `DriverInfo` table. All the data in the column will be lost.

*/
-- CreateEnum
CREATE TYPE "DeviceState" AS ENUM ('offline', 'online');

-- AlterTable
ALTER TABLE "DriverInfo" DROP COLUMN "activeDevices",
DROP COLUMN "state";

-- DropEnum
DROP TYPE "public"."State";

-- CreateTable
CREATE TABLE "DriverDevice" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "deviceId" TEXT NOT NULL,
    "state" "DeviceState" NOT NULL DEFAULT 'offline',

    CONSTRAINT "DriverDevice_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DriverDevice_driverId_deviceId_key" ON "DriverDevice"("driverId", "deviceId");

-- AddForeignKey
ALTER TABLE "DriverDevice" ADD CONSTRAINT "DriverDevice_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverInfo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
