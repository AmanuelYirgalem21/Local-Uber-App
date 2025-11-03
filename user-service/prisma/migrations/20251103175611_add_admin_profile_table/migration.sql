-- CreateEnum
CREATE TYPE "AdminType" AS ENUM ('general', 'super');

-- CreateEnum
CREATE TYPE "AdminStatus" AS ENUM ('pending', 'active');

-- CreateTable
CREATE TABLE "AdminProfile" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "fullName" VARCHAR(100) NOT NULL,
    "photo" VARCHAR(255),
    "type" "AdminType" NOT NULL,
    "email" VARCHAR(255) NOT NULL,
    "status" "AdminStatus" NOT NULL DEFAULT 'pending',
    "verifiedAt" TIMESTAMP(3),
    "password" VARCHAR(255) NOT NULL,

    CONSTRAINT "AdminProfile_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "AdminProfile_phoneNumber_key" ON "AdminProfile"("phoneNumber");

-- CreateIndex
CREATE UNIQUE INDEX "AdminProfile_email_key" ON "AdminProfile"("email");
