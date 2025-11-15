/*
  Warnings:

  - A unique constraint covering the columns `[driverId]` on the table `Penalty` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Penalty_driverId_key" ON "Penalty"("driverId");
