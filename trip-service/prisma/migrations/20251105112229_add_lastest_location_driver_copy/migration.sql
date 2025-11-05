/*
  Warnings:

  - You are about to drop the column `lastLocation` on the `DriverCopy` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DriverCopy" DROP COLUMN "lastLocation",
ADD COLUMN     "lastestLocation" JSONB;
