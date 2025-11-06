/*
  Warnings:

  - You are about to drop the `PassengerCopy` table. If the table is not empty, all the data it contains will be lost.

*/
-- DropTable
DROP TABLE "public"."PassengerCopy";

-- AddForeignKey
ALTER TABLE "Trips" ADD CONSTRAINT "Trips_driverId_fkey" FOREIGN KEY ("driverId") REFERENCES "DriverCopy"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
