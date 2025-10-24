/*
  Warnings:

  - The `issuedBy` column on the `VerificationCodes` table would be dropped and recreated. This will lead to data loss if there is data in the column.
  - A unique constraint covering the columns `[phoneNumber]` on the table `VerificationCodes` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "public"."VerificationCodes_phoneNumber_issuedBy_key";

-- AlterTable
ALTER TABLE "VerificationCodes" DROP COLUMN "issuedBy",
ADD COLUMN     "issuedBy" "IssuedBy" NOT NULL DEFAULT 'self';

-- CreateIndex
CREATE UNIQUE INDEX "VerificationCodes_phoneNumber_key" ON "VerificationCodes"("phoneNumber");
