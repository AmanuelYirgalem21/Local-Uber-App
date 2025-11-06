/*
  Warnings:

  - You are about to drop the column `currentLocation` on the `DriverInfo` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DriverDevice" ADD COLUMN     "currentLocation" JSONB;

-- AlterTable
ALTER TABLE "DriverInfo" DROP COLUMN "currentLocation";
