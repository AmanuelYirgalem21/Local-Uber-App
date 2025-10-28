/*
  Warnings:

  - You are about to drop the `ActivationCode` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."ActivationCode" DROP CONSTRAINT "ActivationCode_driverId_fkey";

-- DropTable
DROP TABLE "public"."ActivationCode";

-- CreateTable
CREATE TABLE "ActivationCodes" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "channel" "ChannelType" NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "activatedAt" TIMESTAMP(3),
    "status" "ActivationStatus" NOT NULL DEFAULT 'active',

    CONSTRAINT "ActivationCodes_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "ActivationCodes_driverId_key" ON "ActivationCodes"("driverId");

-- AddForeignKey
ALTER TABLE "ActivationCodes" ADD CONSTRAINT "ActivationCodes_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverInfo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
