-- CreateTable
CREATE TABLE "PassengerCopy" (
    "id" TEXT NOT NULL,
    "phoneNumber" TEXT NOT NULL,
    "photo" TEXT,

    CONSTRAINT "PassengerCopy_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PassengerCopy_phoneNumber_key" ON "PassengerCopy"("phoneNumber");
