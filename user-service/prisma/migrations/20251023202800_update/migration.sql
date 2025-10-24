/*
  Warnings:

  - You are about to drop the column `issuedBy` on the `VerificationCodes` table. All the data in the column will be lost.

*/
-- AlterTable
ALTER TABLE "VerificationCodes" DROP COLUMN "issuedBy";

-- DropEnum
DROP TYPE "public"."IssuedBy";
