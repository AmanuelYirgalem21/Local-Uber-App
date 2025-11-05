/*
  Warnings:

  - You are about to drop the column `lastestLocation` on the `DriverCopy` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DriverCopy" DROP COLUMN "lastestLocation",
ADD COLUMN     "currentLocation" JSONB;
