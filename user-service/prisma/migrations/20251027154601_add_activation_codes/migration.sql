-- CreateEnum
CREATE TYPE "ActivationStatus" AS ENUM ('active', 'expired', 'used');

-- CreateEnum
CREATE TYPE "ChannelType" AS ENUM ('telegram', 'sms');

-- CreateTable
CREATE TABLE "ActivationCode" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "channel" "ChannelType" NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "activatedAt" TIMESTAMP(3),
    "status" "ActivationStatus" NOT NULL DEFAULT 'active',

    CONSTRAINT "ActivationCode_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ActivationCode_driverId_key" ON "ActivationCode"("driverId");

-- AddForeignKey
ALTER TABLE "ActivationCode" ADD CONSTRAINT "ActivationCode_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverInfo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
