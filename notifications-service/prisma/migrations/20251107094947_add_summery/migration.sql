/*
  Warnings:

  - Added the required column `summery` to the `Notification` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "summery" TEXT NOT NULL;
