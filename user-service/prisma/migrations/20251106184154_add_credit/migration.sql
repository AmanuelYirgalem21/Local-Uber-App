-- CreateTable
CREATE TABLE "Credit" (
    "id" TEXT NOT NULL,
    "driverId" TEXT NOT NULL,
    "amount" DECIMAL(10,2) NOT NULL,
    "recipientAccount" VARCHAR(255) NOT NULL,
    "attachment" VARCHAR(255) NOT NULL,
    "depositedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Credit_pkey" PRIMARY KEY ("id")
);

-- AddForeignKey
ALTER TABLE "Credit" ADD CONSTRAINT "Credit_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverInfo"("id") ON DELETE CASCADE ON UPDATE CASCADE;
