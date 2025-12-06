-- CreateEnum
CREATE TYPE "AppNotificationType" AS ENUM ('patch', 'minor', 'major');

-- CreateEnum
CREATE TYPE "NotificationsType" AS ENUM ('general', 'targeted');

-- CreateEnum
CREATE TYPE "DriverStatus" AS ENUM ('initialized', 'active', 'approved', 'suspended', 'agreed', 'completed', 'rejected', 'terminated', 'deleted');

-- CreateTable
CREATE TABLE "AppNotification" (
    "id" TEXT NOT NULL,
    "type" "AppNotificationType" NOT NULL,
    "version" VARCHAR(20) NOT NULL,
    "title" VARCHAR(255) NOT NULL,
    "androidUrl" VARCHAR(255),
    "iosUrl" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "AppNotification_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "DriverCopy" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "deviceToken" TEXT[],
    "phoneNumber" TEXT NOT NULL,
    "fullName" VARCHAR(100) NOT NULL,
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
    "summery" TEXT NOT NULL,
    "content" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "Notification_pkey" PRIMARY KEY ("id")
);
