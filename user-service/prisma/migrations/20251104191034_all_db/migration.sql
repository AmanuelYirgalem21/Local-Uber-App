/*
  Warnings:

  - Added the required column `lastLocation` to the `DriverInfo` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "DriverInfo" ADD COLUMN     "lastLocation" JSONB NOT NULL;
