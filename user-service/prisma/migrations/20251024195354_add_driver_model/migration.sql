-- CreateEnum
CREATE TYPE "DriverStatus" AS ENUM ('uninitialized', 'initialized', 'active', 'approved', 'suspended', 'agreed', 'completed', 'rejected', 'terminated', 'deleted');

-- CreateEnum
CREATE TYPE "State" AS ENUM ('offline', 'online');

-- CreateTable
CREATE TABLE "DriverInfo" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "state" "State" NOT NULL DEFAULT 'offline',
    "marketingEmail" BOOLEAN,
    "status" "DriverStatus" NOT NULL DEFAULT 'uninitialized',
    "activeDeviceId" TEXT NOT NULL,
    "fullName" VARCHAR(100) NOT NULL,
    "driverLicenseNumber" VARCHAR(50) NOT NULL,
    "photo" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "rejectionReason" TEXT,

    CONSTRAINT "DriverInfo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DriverInfo_phoneNumber_key" ON "DriverInfo"("phoneNumber");
