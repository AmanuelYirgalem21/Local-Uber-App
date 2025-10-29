/*
  Warnings:

  - You are about to drop the `DriverDevice` table. If the table is not empty, all the data it contains will be lost.
  - Added the required column `activeDeviceId` to the `DriverInfo` table without a default value. This is not possible if the table is not empty.

*/
-- DropForeignKey
ALTER TABLE "public"."DriverDevice" DROP CONSTRAINT "DriverDevice_driverId_fkey";

-- AlterTable
ALTER TABLE "DriverInfo" ADD COLUMN     "activeDeviceId" TEXT NOT NULL,
ADD COLUMN     "state" "DeviceState" NOT NULL DEFAULT 'offline';

-- DropTable
DROP TABLE "public"."DriverDevice";
