-- CreateEnum
CREATE TYPE "IssuedBy" AS ENUM ('system', 'admin');

-- CreateTable
CREATE TABLE "verificationCodes" (
    "id" SERIAL NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "issuedBy" "IssuedBy" NOT NULL DEFAULT 'system',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "keepRecord" BOOLEAN NOT NULL DEFAULT false,

    CONSTRAINT "verificationCodes_pkey" PRIMARY KEY ("id")
);
