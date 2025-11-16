/*
  Warnings:

  - You are about to drop the column `deviceToken` on the `DriverInfo` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DriverDevice" ADD COLUMN     "fcmToken" TEXT;

-- AlterTable
ALTER TABLE "DriverInfo" DROP COLUMN "deviceToken";
