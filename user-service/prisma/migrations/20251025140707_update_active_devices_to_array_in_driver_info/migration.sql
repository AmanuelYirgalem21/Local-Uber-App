/*
  Warnings:

  - You are about to drop the column `activeDeviceId` on the `DriverInfo` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DriverInfo" DROP COLUMN "activeDeviceId",
ADD COLUMN     "activeDevices" TEXT[] DEFAULT ARRAY[]::TEXT[];
