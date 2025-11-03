/*
  Warnings:

  - You are about to drop the `AdminRefreshToken` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropForeignKey
ALTER TABLE "public"."AdminRefreshToken" DROP CONSTRAINT "AdminRefreshToken_adminId_fkey";

-- DropTable
DROP TABLE "public"."AdminRefreshToken";
