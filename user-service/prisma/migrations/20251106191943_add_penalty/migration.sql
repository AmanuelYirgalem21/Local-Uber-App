-- CreateEnum
CREATE TYPE "PenaltyType" AS ENUM ('suspension', 'termination');

-- CreateTable
CREATE TABLE "Penalty" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "type" "PenaltyType" NOT NULL,
    "description" TEXT NOT NULL,
    "startAt" TIMESTAMP(3) NOT NULL,
    "endAt" TIMESTAMP(3),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Penalty_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Penalty" ADD CONSTRAINT "Penalty_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverInfo"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
