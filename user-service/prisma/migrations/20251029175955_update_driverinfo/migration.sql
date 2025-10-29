/*
  Warnings:

  - The values [uninitialized] on the enum `DriverStatus` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "DriverStatus_new" AS ENUM ('initialized', 'active', 'approved', 'suspended', 'agreed', 'completed', 'rejected', 'terminated', 'deleted');
ALTER TABLE "public"."DriverInfo" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "DriverInfo" ALTER COLUMN "status" TYPE "DriverStatus_new" USING ("status"::text::"DriverStatus_new");
ALTER TYPE "DriverStatus" RENAME TO "DriverStatus_old";
ALTER TYPE "DriverStatus_new" RENAME TO "DriverStatus";
DROP TYPE "public"."DriverStatus_old";
COMMIT;

-- AlterTable
ALTER TABLE "DriverInfo" ALTER COLUMN "status" DROP DEFAULT;
