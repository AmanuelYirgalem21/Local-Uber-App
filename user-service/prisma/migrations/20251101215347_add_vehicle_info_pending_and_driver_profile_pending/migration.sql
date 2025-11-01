-- CreateTable
CREATE TABLE "DriverProfilePending" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "fullName" VARCHAR(100),
    "phoneNumber" TEXT,
    "driverLicenseNumber" VARCHAR(50),
    "photo" VARCHAR(255),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "DriverProfilePending_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "VehicleInfoPending" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "vehiclePhoto" VARCHAR(255),
    "model" VARCHAR(50),
    "productionYear" INTEGER,
    "seatCount" INTEGER,
    "color" VARCHAR(30),
    "plateNumber" VARCHAR(20),
    "boardNumber" VARCHAR(20),
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "VehicleInfoPending_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "DriverProfilePending_driverId_key" ON "DriverProfilePending"("driverId");

-- CreateIndex
CREATE UNIQUE INDEX "DriverProfilePending_phoneNumber_key" ON "DriverProfilePending"("phoneNumber");

-- CreateIndex
CREATE UNIQUE INDEX "VehicleInfoPending_driverId_key" ON "VehicleInfoPending"("driverId");

-- AddForeignKey
ALTER TABLE "DriverProfilePending" ADD CONSTRAINT "DriverProfilePending_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverInfo"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "VehicleInfoPending" ADD CONSTRAINT "VehicleInfoPending_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverInfo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
