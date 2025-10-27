-- CreateTable
CREATE TABLE "VehicleInfo" (
    "id" SERIAL NOT NULL,
    "driverId" TEXT NOT NULL,
    "vehiclePhoto" VARCHAR(255) NOT NULL,
    "model" VARCHAR(50) NOT NULL,
    "productionYear" INTEGER NOT NULL,
    "seatCount" INTEGER NOT NULL,
    "color" VARCHAR(30) NOT NULL,
    "plateNumber" VARCHAR(20) NOT NULL,
    "boardNumber" VARCHAR(20) NOT NULL,
    "rejectionReason" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "VehicleInfo_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "VehicleInfo_driverId_key" ON "VehicleInfo"("driverId");

-- AddForeignKey
ALTER TABLE "VehicleInfo" ADD CONSTRAINT "VehicleInfo_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverInfo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
