import logger from "../../utils/logger";
import IhydroClient from "./ihydro.client";
import IhydroMapper from "./ihydro.mapper";
import ihydroRepository from "./ihydro.repository";

export default class ihydroService {
    constructor(
        private readonly client = new IhydroClient(),
        private readonly repository = new ihydroRepository(),
        private readonly mapper = new IhydroMapper(),
    ) { }

    private async syncHistoricalRainfall(): Promise<void> {
        const raw = await this.client.getHistoricalRainfall();

        for (const station of raw.data ?? []) {
            const rows = this.mapper.mapHistoricalRainfallItem(station);
            await this.repository.insertRainfallBulk(rows);
        }
    }

    private async syncHistoricalWaterLevel(): Promise<void> {
        const raw = await this.client.getHistoricalWaterLevel();

        for (const station of raw.data ?? []) {
            const rows = this.mapper.mapHistoricalWaterLevelItem(station);
            await this.repository.insertWaterLevelBulk(rows);
        }
    }

    async insertHistoricalData(): Promise<void> {
        try {
            await this.syncHistoricalRainfall();
        } catch (error) {
            logger.error("iHydro historical rainfall failed", error);
        }

        try {
            await this.syncHistoricalWaterLevel();
        } catch (error) {
            logger.error("iHydro historical water level failed", error);
        }
    }

    async insertCurrentData(): Promise<void> {
        try {
            const raw_rainfall = await this.client.getLatestRainfall()
            const raw_waterlevel = await this.client.getLatestWaterLevel()

            const reading_rainfall = this.mapper.mapLatestRainfall(raw_rainfall)
            const reading_waterlevel = this.mapper.mapLatestWaterLevel(raw_waterlevel)

            await this.repository.upsertRainfall(reading_rainfall)
            await this.repository.upsertWaterLevel(reading_waterlevel)

        } catch (error) {
            logger.error("Calling iHydro current API failed", error)
        }
    }
}