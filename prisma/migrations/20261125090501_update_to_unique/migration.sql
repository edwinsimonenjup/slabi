/*
  Warnings:

  - A unique constraint covering the columns `[stationId,timestamp]` on the table `IhydroWaterLevelReading` will be added. If there are existing duplicate values, this will fail.

*/
-- DropIndex
DROP INDEX "IhydroWaterLevelReading_stationId_timestamp_idx";

-- CreateIndex
CREATE UNIQUE INDEX "IhydroWaterLevelReading_stationId_timestamp_key" ON "IhydroWaterLevelReading"("stationId", "timestamp");
