-- CreateTable
CREATE TABLE "IhydroWaterLevelReading" (
    "id" SERIAL NOT NULL,
    "stationId" TEXT NOT NULL,
    "name" TEXT,
    "type" TEXT,
    "division" TEXT,
    "divisionId" TEXT,
    "riverBasin" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "normalLevel" DOUBLE PRECISION,
    "alertLevel" DOUBLE PRECISION,
    "warningLevel" DOUBLE PRECISION,
    "dangerLevel" DOUBLE PRECISION,
    "wlReading" DOUBLE PRECISION,
    "wlStatus" TEXT,
    "timestamp" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IhydroWaterLevelReading_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "IhydroRainfallReading" (
    "id" SERIAL NOT NULL,
    "stationId" TEXT NOT NULL,
    "name" TEXT,
    "type" TEXT,
    "division" TEXT,
    "riverBasin" TEXT,
    "latitude" DOUBLE PRECISION,
    "longitude" DOUBLE PRECISION,
    "rfHourly" DOUBLE PRECISION,
    "reading" DOUBLE PRECISION,
    "rfHourlyStatus" TEXT,
    "timestamp" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "IhydroRainfallReading_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "IhydroWaterLevelReading_stationId_timestamp_idx" ON "IhydroWaterLevelReading"("stationId", "timestamp");

-- CreateIndex
CREATE UNIQUE INDEX "IhydroRainfallReading_stationId_timestamp_key" ON "IhydroRainfallReading"("stationId", "timestamp");
