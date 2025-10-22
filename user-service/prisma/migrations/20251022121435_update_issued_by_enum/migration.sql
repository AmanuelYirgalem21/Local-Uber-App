/*
  Warnings:

  - The values [system] on the enum `IssuedBy` will be removed. If these variants are still used in the database, this will fail.

*/
-- AlterEnum
BEGIN;
CREATE TYPE "IssuedBy_new" AS ENUM ('self', 'admin');
ALTER TABLE "public"."verificationCodes" ALTER COLUMN "issuedBy" DROP DEFAULT;
ALTER TABLE "verificationCodes" ALTER COLUMN "issuedBy" TYPE "IssuedBy_new" USING ("issuedBy"::text::"IssuedBy_new");
ALTER TYPE "IssuedBy" RENAME TO "IssuedBy_old";
ALTER TYPE "IssuedBy_new" RENAME TO "IssuedBy";
DROP TYPE "public"."IssuedBy_old";
ALTER TABLE "verificationCodes" ALTER COLUMN "issuedBy" SET DEFAULT 'self';
COMMIT;

-- AlterTable
ALTER TABLE "verificationCodes" ALTER COLUMN "issuedBy" SET DEFAULT 'self';
