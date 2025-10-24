/*
  Warnings:

  - You are about to drop the `ThirdPartyVerifications` table. If the table is not empty, all the data it contains will be lost.

*/
-- CreateEnum
CREATE TYPE "IssuedBy" AS ENUM ('self', 'admin');

-- AlterTable
ALTER TABLE "VerificationCodes" ADD COLUMN     "issuedBy" "IssuedBy" NOT NULL DEFAULT 'self';

-- DropTable
DROP TABLE "public"."ThirdPartyVerifications";

-- DropEnum
DROP TYPE "public"."SentBy";
