/*
  Warnings:

  - The primary key for the `VerificationCodes` table will be changed. If it partially fails, the table could be left without primary key constraint.

*/
-- AlterTable
ALTER TABLE "VerificationCodes" DROP CONSTRAINT "VerificationCodes_pkey",
ALTER COLUMN "id" DROP DEFAULT,
ALTER COLUMN "id" SET DATA TYPE TEXT,
ADD CONSTRAINT "VerificationCodes_pkey" PRIMARY KEY ("id");
DROP SEQUENCE "VerificationCodes_id_seq";
