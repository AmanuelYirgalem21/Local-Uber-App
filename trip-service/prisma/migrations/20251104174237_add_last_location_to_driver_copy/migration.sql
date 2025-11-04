/*
  Warnings:

  - Added the required column `lastLocation` to the `DriverCopy` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "DriverCopy" ADD COLUMN     "lastLocation" JSONB NOT NULL;
