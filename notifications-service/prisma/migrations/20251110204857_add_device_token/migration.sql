/*
  Warnings:

  - The `deviceToken` column on the `DriverCopy` table would be dropped and recreated. This will lead to data loss if there is data in the column.

*/
-- AlterTable
ALTER TABLE "DriverCopy" DROP COLUMN "deviceToken",
ADD COLUMN     "deviceToken" TEXT[];
