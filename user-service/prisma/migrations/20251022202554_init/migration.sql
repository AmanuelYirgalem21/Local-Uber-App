-- CreateEnum
CREATE TYPE "IssuedBy" AS ENUM ('self', 'admin');

-- CreateTable
CREATE TABLE "VerificationCodes" (
    "id" SERIAL NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "code" TEXT NOT NULL,
    "issuedBy" "IssuedBy" NOT NULL DEFAULT 'self',
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VerificationCodes_pkey" PRIMARY KEY ("id")
);
