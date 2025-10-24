/*
  Warnings:

  - A unique constraint covering the columns `[phoneNumber,issuedBy]` on the table `VerificationCodes` will be added. If there are existing duplicate values, this will fail.
  - Changed the type of `issuedBy` on the `VerificationCodes` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- AlterTable
ALTER TABLE "VerificationCodes" DROP COLUMN "issuedBy",
ADD COLUMN     "issuedBy" TEXT NOT NULL;

-- CreateIndex
CREATE UNIQUE INDEX "VerificationCodes_phoneNumber_issuedBy_key" ON "VerificationCodes"("phoneNumber", "issuedBy");
