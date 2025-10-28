/*
  Warnings:

  - You are about to drop the column `activatedAt` on the `ActivationCodes` table. All the data in the column will be lost.

*/
-- DropIndex
DROP INDEX "public"."ActivationCodes_driverId_key";

-- AlterTable
ALTER TABLE "ActivationCodes" DROP COLUMN "activatedAt",
ADD COLUMN     "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;
