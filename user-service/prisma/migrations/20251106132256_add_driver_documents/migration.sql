-- CreateTable
CREATE TABLE "DriverDocuments" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "vehicleTitle" VARCHAR(255) NOT NULL,
    "driverLicense" VARCHAR(255) NOT NULL,
    "governmentID" VARCHAR(255) NOT NULL,
    "taxClearanceCertificate" VARCHAR(255) NOT NULL,
    "thirdPartyInsurance" VARCHAR(255) NOT NULL,
    "powerOfAttorney" VARCHAR(255) NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DriverDocuments_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DriverDocuments_driverId_key" ON "DriverDocuments"("driverId");

-- AddForeignKey
ALTER TABLE "DriverDocuments" ADD CONSTRAINT "DriverDocuments_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverInfo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
