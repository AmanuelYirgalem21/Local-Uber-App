/*
  Warnings:

  - Changed the type of `type` on the `Rates` table. No cast exists, the column would be dropped and recreated, which cannot be done if there is data, since the column is required.

*/
-- CreateEnum
CREATE TYPE "RateType" AS ENUM ('regular', 'night', 'holiday');

-- AlterTable
ALTER TABLE "Rates" DROP COLUMN "type",
ADD COLUMN     "type" "RateType" NOT NULL;

-- DropEnum
DROP TYPE "public"."FareType";
