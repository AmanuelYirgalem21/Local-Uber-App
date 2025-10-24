-- CreateEnum
CREATE TYPE "SentBy" AS ENUM ('TELEGRAM', 'SMS');

-- CreateTable
CREATE TABLE "ThirdPartyVerifications" (
    "id" SERIAL NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "verificationId" TEXT,
    "requestId" TEXT,
    "sentBy" "SentBy" NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ThirdPartyVerifications_pkey" PRIMARY KEY ("id")
);
