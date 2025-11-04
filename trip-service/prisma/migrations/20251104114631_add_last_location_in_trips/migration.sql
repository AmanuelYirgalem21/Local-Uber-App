/*
  Warnings:

  - Added the required column `status` to the `DriverCopy` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "DriverStatus" AS ENUM ('initialized', 'active', 'approved', 'suspended', 'agreed', 'completed', 'rejected', 'terminated', 'deleted');

-- AlterTable
ALTER TABLE "DriverCopy" ADD COLUMN     "status" "DriverStatus" NOT NULL;

-- AlterTable
ALTER TABLE "Trips" ADD COLUMN     "lastLocation" JSONB;
