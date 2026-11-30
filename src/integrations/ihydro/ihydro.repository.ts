import { UpsertiHydroRainfallDTO, UpsertiHydroWaterLevelDTO } from "./ihydro.dto";
import { prisma } from "../../lib/prisma";

export default class ihydroRepository {
    private readonly BATCH_SIZE = 200

    private buildRainfallUpsertQuery(data: UpsertiHydroRainfallDTO) {
        return prisma.ihydroRainfallReading.upsert({
            where: {
                stationId_timestamp: {
                    timestamp: data.timestamp,
                    stationId: data.stationId,
                }
            },
            update: {
                stationId: data.stationId,
                name: data.name,
                type: data.type,
                division: data.division,
                riverBasin: data.riverBasin,
                latitude: data.latitude,
                longitude: data.longitude,
                reading: data.reading,
                timestamp: data.timestamp,
            },
            create: {
                stationId: data.stationId,
                name: data.name,
                type: data.type,
                division: data.division,
                riverBasin: data.riverBasin,
                latitude: data.latitude,
                longitude: data.longitude,
                reading: data.reading,
                timestamp: data.timestamp,
            }
        })
    }

    async upsertRainfall(readings: UpsertiHydroRainfallDTO[]): Promise<void> {
        for (let i = 0; i < readings.length; i += this.BATCH_SIZE) {
            const batch = readings.slice(i, i + this.BATCH_SIZE)
            await prisma.$transaction(batch.map((r) => this.buildRainfallUpsertQuery(r)))
        }
    }

    private buildWaterLevelUpsertQuery(data: UpsertiHydroWaterLevelDTO) {
        return prisma.ihydroWaterLevelReading.upsert({
            where: {
                stationId_timestamp: {
                    timestamp: data.timestamp,
                    stationId: data.stationId,
                }
            },
            update: {
                stationId: data.stationId,
                name: data.name,
                type: data.type,
                division: data.division,
                divisionId: data.divisionId,
                riverBasin: data.riverBasin,
                latitude: data.latitude,
                longitude: data.longitude,
                normalLevel: data.normalLevel,
                alertLevel: data.alertLevel,
                warningLevel: data.warningLevel,
                dangerLevel: data.dangerLevel,
                wlReading: data.wlReading,
                wlStatus: data.wlStatus,
                timestamp: data.timestamp,
            },
            create: {
                stationId: data.stationId,
                name: data.name,
                type: data.type,
                division: data.division,
                divisionId: data.divisionId,
                riverBasin: data.riverBasin,
                latitude: data.latitude,
                longitude: data.longitude,
                normalLevel: data.normalLevel,
                alertLevel: data.alertLevel,
                warningLevel: data.warningLevel,
                dangerLevel: data.dangerLevel,
                wlReading: data.wlReading,
                wlStatus: data.wlStatus,
                timestamp: data.timestamp,
            },
        })
    }

    async upsertWaterLevel(readings: UpsertiHydroWaterLevelDTO[]): Promise<void> {
        for (let i = 0; i < readings.length; i += this.BATCH_SIZE) {
            const batch = readings.slice(i, i + this.BATCH_SIZE)
            await prisma.$transaction(batch.map((r) => this.buildWaterLevelUpsertQuery(r)))
        }
    }

    async insertRainfallBulk(readings: UpsertiHydroRainfallDTO[]): Promise<void> {
        for (let i = 0; i < readings.length; i += this.BATCH_SIZE) {
            await prisma.ihydroRainfallReading.createMany({
                data: readings.slice(i, i + this.BATCH_SIZE),
                skipDuplicates: true,
            });
        }
    }

    async insertWaterLevelBulk(readings: UpsertiHydroWaterLevelDTO[]): Promise<void> {
        for (let i = 0; i < readings.length; i += this.BATCH_SIZE) {
            await prisma.ihydroWaterLevelReading.createMany({
                data: readings.slice(i, i + this.BATCH_SIZE),
                skipDuplicates: true,
            });
        }
    }
}