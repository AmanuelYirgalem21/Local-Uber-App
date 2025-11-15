/*
  Warnings:

  - A unique constraint covering the columns `[driverId,deviceId]` on the table `RefreshToken` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[adminId,deviceId]` on the table `RefreshToken` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."RefreshToken_deviceId_adminId_key";

-- DropIndex
DROP INDEX "public"."RefreshToken_deviceId_driverId_key";

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_driverId_deviceId_key" ON "RefreshToken"("driverId", "deviceId");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_adminId_deviceId_key" ON "RefreshToken"("adminId", "deviceId");
