/*
  Warnings:

  - You are about to drop the column `activeDeviceId` on the `DriverInfo` table. All the data in the column will be lost.
  - You are about to drop the column `state` on the `DriverInfo` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DriverInfo" DROP COLUMN "activeDeviceId",
DROP COLUMN "state";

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
