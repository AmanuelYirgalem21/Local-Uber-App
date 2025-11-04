/*
  Warnings:

  - You are about to drop the column `Balance` on the `DriverInfo` table. All the data in the column will be lost.
  - Added the required column `approvedAt` to the `DriverInfo` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "DriverInfo" DROP COLUMN "Balance",
ADD COLUMN     "approvedAt" TIMESTAMP(3) NOT NULL,
ADD COLUMN     "balance" DECIMAL(65,30) NOT NULL DEFAULT 0;
