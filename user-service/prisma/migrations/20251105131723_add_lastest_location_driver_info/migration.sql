/*
  Warnings:

  - You are about to drop the column `lastestLocation` on the `DriverInfo` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DriverInfo" DROP COLUMN "lastestLocation",
ADD COLUMN     "currentLocation" JSONB;
