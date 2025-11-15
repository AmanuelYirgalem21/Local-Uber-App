/*
  Warnings:

  - A unique constraint covering the columns `[deviceId,driverId]` on the table `RefreshToken` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[deviceId,adminId]` on the table `RefreshToken` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."RefreshToken_driverId_deviceId_key";

-- AlterTable
ALTER TABLE "RefreshToken" ADD COLUMN     "adminId" TEXT,
ALTER COLUMN "driverId" DROP NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_deviceId_driverId_key" ON "RefreshToken"("deviceId", "driverId");

-- CreateIndex
CREATE UNIQUE INDEX "RefreshToken_deviceId_adminId_key" ON "RefreshToken"("deviceId", "adminId");

-- AddForeignKey
ALTER TABLE "RefreshToken" ADD CONSTRAINT "RefreshToken_adminId_fkey" FOREIGN KEY ("adminId") REFERENCES "AdminProfile"("id") ON DELETE CASCADE ON UPDATE CASCADE;
