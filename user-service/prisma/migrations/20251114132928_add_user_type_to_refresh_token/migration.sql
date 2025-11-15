/*
  Warnings:

  - Added the required column `userType` to the `RefreshToken` table without a default value. This is not possible if the table is not empty.

*/
-- CreateEnum
CREATE TYPE "userType" AS ENUM ('driver', 'admin');

-- AlterTable
ALTER TABLE "DriverInfo" ADD COLUMN     "deviceToken" TEXT[];

-- AlterTable
ALTER TABLE "RefreshToken" ADD COLUMN     "userType" "userType" NOT NULL;
