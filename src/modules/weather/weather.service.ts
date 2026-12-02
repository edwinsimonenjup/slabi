import { prisma } from "../../lib/prisma";
import type { locationDTO, StationWaterLevelDto, WaterLevelItemDto, WeatherDTO } from "./weather.dto";

export default class WeatherService {
	private getEightHoursAgoMyt(): string {
		const MYT_OFFSET_MS = 8 * 60 * 60 * 1000;
		const EIGHT_HOURS_MS = 8 * 60 * 60 * 1000;

		const cutoffMyt = new Date(Date.now() + MYT_OFFSET_MS - EIGHT_HOURS_MS);
		// Produces "YYYY-MM-DD HH:mm:ss" in +08:00
		return cutoffMyt.toISOString().replace("T", " ").slice(0, 19);
	}

	async getLocation(): Promise<locationDTO[]> {
		const list = await prisma.weather.findMany({
			select: {
				id: true,
				location: true,
				lat: true,
				lon: true,
			},
		});

		if (!list) throw new Error("No location found in the system");

		return list.map((item) => ({
			id: item.id,
			location: item.location,
			lat: item.lat,
			lon: item.lon,
		}));
	}

	async getDetails(location: string): Promise<WeatherDTO> {
		const details = await prisma.weather.findFirst({
			where: { location: location },
			select: {
				location: true,
				weather: true,
				temp: true,
				pressure: true,
				humidity: true,
				wind_speed: true,
				wind_degree: true,
				sunrise: true,
				sunset: true,
			},
		});

		if (!details)
			throw new Error("No weather details found for the specified location");

		return {
			location: details.location,
			weather: details.weather,
			temp: details.temp,
			pressure: details.pressure,
			humidity: details.humidity,
			wind_speed: details.wind_speed,
			wind_degree: details.wind_degree,
			sunrise: details.sunrise,
			sunset: details.sunset,
		};
	}

	async getWaterLevel(_station: string): Promise<StationWaterLevelDto> {
		const [waterRows, rainfallRows] = await Promise.all([
			prisma.ihydroWaterLevelReading.findMany({
				where: { name: _station },
				orderBy: { timestamp: "desc" },
				take: 500,
				select: { timestamp: true, wlReading: true },
			}),
			prisma.ihydroRainfallReading.findMany({
				where: { name: _station },
				orderBy: { timestamp: "desc" },
				take: 500,
				select: { timestamp: true, reading: true },
			}),
		]);

		const hourly = new Map<
			string,
			{ date: string; time: string; wl: number[]; rf: number[] }
		>();

		const getSlot = (ts: string) => {
			const [date = "", rawTime = ""] = ts.split(/[T\s]/);
			const hour = rawTime.slice(0, 2);
			if (!date || !hour) return null;

			const time = `${hour}:00`;
			const key = `${date} ${time}`;
			if (!hourly.has(key)) {
				hourly.set(key, { date, time, wl: [], rf: [] });
			}
			return hourly.get(key)!;
		};

		for (const row of waterRows) {
			if (row.wlReading === null) continue;
			const slot = getSlot(row.timestamp);
			if (slot) slot.wl.push(row.wlReading);
		}

		for (const row of rainfallRows) {
			if (row.reading === null) continue;
			const slot = getSlot(row.timestamp);
			if (slot) slot.rf.push(row.reading);
		}

		const readings = Array.from(hourly.values()).slice(-8).map(({ date, time, wl, rf }) => ({
			date,
			time,
			water_level: wl.length
				? Number((wl.reduce((a, b) => a + b, 0) / wl.length).toFixed(2))
				: null,
			rainfall: rf.length
				? Number((Math.max(...rf) - Math.min(...rf)).toFixed(2))
				: null,
		}));

		return {
			station: _station,
			has_water_level: readings.some((r) => r.water_level !== null),
			has_rainfall: readings.some((r) => r.rainfall !== null),
			readings,
		}
	}
}
