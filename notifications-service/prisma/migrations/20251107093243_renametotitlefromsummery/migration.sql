-- CreateEnum
CREATE TYPE "NotificationsType" AS ENUM ('general', 'targeted');

-- CreateEnum
CREATE TYPE "DriverStatus" AS ENUM ('initialized', 'active', 'approved', 'suspended', 'agreed', 'completed', 'rejected', 'terminated', 'deleted');

-- CreateTable
CREATE TABLE "DriverCopy" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "status" "DriverStatus" NOT NULL,

    CONSTRAINT "DriverCopy_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "Notification" (
    "id" TEXT NOT NULL,
    "type" "NotificationsType" NOT NULL,
    "driverIds" JSONB,
    "deletedDriverIds" JSONB,
    "title" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);
