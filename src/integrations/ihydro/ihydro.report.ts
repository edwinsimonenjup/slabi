import { prisma } from "../../lib/prisma";
import logger from "../../utils/logger";
import { StationStalenessDto } from "./ihydro.dto";

export class StationStalenessService {
    async getStaleStationsReport(thresholdHours = 8): Promise<StationStalenessDto[]> {
        const [latestWater, latestRainfall] = await Promise.all([
            prisma.ihydroWaterLevelReading.groupBy({
                by: ["name"],
                _max: { timestamp: true },
            }),
            prisma.ihydroRainfallReading.groupBy({
                by: ["name"],
                _max: { timestamp: true },
            }),
        ]);

        const waterMap = new Map<string, string | null>();
        for (const row of latestWater) {
            const stationName = row.name?.trim();
            if (!stationName) continue;
            waterMap.set(stationName, row._max?.timestamp ?? null);
        }

        const rainfallMap = new Map<string, string | null>();
        for (const row of latestRainfall) {
            const stationName = row.name?.trim();
            if (!stationName) continue;
            rainfallMap.set(stationName, row._max?.timestamp ?? null);
        }

        const allStations = new Set<string>([
            ...waterMap.keys(),
            ...rainfallMap.keys(),
        ]);

        const nowMs = Date.now();
        const report: StationStalenessDto[] = [];

        for (const station of allStations) {
            const wlTs = waterMap.get(station) ?? null;
            const rfTs = rainfallMap.get(station) ?? null;
            const lastReadingAt = this.pickLatestTimestamp(wlTs, rfTs);
            const parsedMs = lastReadingAt ? this.parseDbTimestampMs(lastReadingAt) : null;

            const hoursSince =
                parsedMs !== null
                    ? Number(((nowMs - parsedMs) / (1000 * 60 * 60)).toFixed(2))
                    : null;

            report.push({
                station,
                last_water_level_at: wlTs,
                last_rainfall_at: rfTs,
                last_reading_at: lastReadingAt,
                hours_since_last_reading: hoursSince,
                stale_over_8h: hoursSince === null ? true : hoursSince > thresholdHours,
            });
        }

        return report
            .filter((item) => item.stale_over_8h)
            .sort(
                (a, b) =>
                    (b.hours_since_last_reading ?? Number.POSITIVE_INFINITY) -
                    (a.hours_since_last_reading ?? Number.POSITIVE_INFINITY),
            );
    }

    private parseDbTimestampMs(ts: string): number | null {
        // Handles "DD-MM-YYYY HH:mm" or "DD-MM-YYYY HH:mm:ss" in Asia/Kuching (+08:00)
        const match = ts
            .trim()
            .match(/^(\d{2})-(\d{2})-(\d{4})[T\s](\d{2}):(\d{2})(?::(\d{2}))?$/);
        if (!match) return null;

        const [, day, month, year, hour, minute, second = "00"] = match;
        const isoWithOffset = `${year}-${month}-${day}T${hour}:${minute}:${second}+08:00`;
        const ms = Date.parse(isoWithOffset);
        return Number.isNaN(ms) ? null : ms;
    }

    private pickLatestTimestamp(a: string | null, b: string | null): string | null {
        if (!a) return b;
        if (!b) return a;
        const msA = this.parseDbTimestampMs(a) ?? Number.NEGATIVE_INFINITY;
        const msB = this.parseDbTimestampMs(b) ?? Number.NEGATIVE_INFINITY;
        return msA >= msB ? a : b;
    }

    async logStaleStations(thresholdHours = 8): Promise<void> {
        const stale = await this.getStaleStationsReport(thresholdHours);

        if (stale.length === 0) return;

        const lines = stale.map((s) => {
            const parts: string[] = [];
            if (s.last_water_level_at) parts.push(`WL: ${s.last_water_level_at}`);
            if (s.last_rainfall_at) parts.push(`RF: ${s.last_rainfall_at}`);
            const detail = parts.length > 0 ? parts.join(" | ") : "no data";
            return `${s.station} [${detail}]`;
        });

        logger.warn(`Stale (> ${thresholdHours}h): ${lines.join("; ")}`);
    }
}