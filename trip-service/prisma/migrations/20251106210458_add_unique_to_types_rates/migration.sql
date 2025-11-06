/*
  Warnings:

  - A unique constraint covering the columns `[type]` on the table `Rates` will be added. If there are existing duplicate values, this will fail.

*/
-- CreateIndex
CREATE UNIQUE INDEX "Rates_type_key" ON "Rates"("type");
