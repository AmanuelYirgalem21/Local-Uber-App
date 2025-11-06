/*
  Warnings:

  - You are about to drop the column `lastLocation` on the `DriverInfo` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "DriverInfo" DROP COLUMN "lastLocation",
ADD COLUMN     "lastestLocation" JSONB;
