-- AlterTable
ALTER TABLE "DriverInfo" ADD COLUMN     "emergencyPhoneNumber" TEXT,
ALTER COLUMN "fullName" DROP NOT NULL,
ALTER COLUMN "driverLicenseNumber" DROP NOT NULL,
ALTER COLUMN "photo" DROP NOT NULL;
