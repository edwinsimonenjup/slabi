import { prisma } from "../../lib/prisma";
import type { locationDTO, StationIdDto, StationWaterLevelDto, WaterLevelItemDto, WeatherDTO } from "./weather.dto";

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


	//Get Water Level and Rainfall Data from iHydro
	async getWaterLevel(station: string): Promise<StationWaterLevelDto> {
		const now = new Date();
		const slots = this.buildLastEightHourSlots(now);
		const validKeys = new Set(slots.map((s) => `${s.date} ${s.time}`));

		const [waterRows, rainfallRows] = await Promise.all([
			prisma.ihydroWaterLevelReading.findMany({
				where: { name: station },
				orderBy: { id: "desc" },
				take: 300,
				select: { timestamp: true, wlReading: true },
			}),
			prisma.ihydroRainfallReading.findMany({
				where: { name: station },
				orderBy: { id: "desc" },
				take: 300,
				select: { timestamp: true, reading: true },
			}),
		]);

		const hourly = new Map<
			string,
			{ date: string; time: string; wl: number[]; rf: number[] }
		>();

		for (const slot of slots) {
			hourly.set(`${slot.date} ${slot.time}`, {
				date: slot.date,
				time: slot.time,
				wl: [],
				rf: [],
			});
		}

		// Parses "02-12-2026 15:45" -> "02-12-2026 15:00"
		const getSlot = (ts: string) => {
			const [date = "", rawTime = ""] = ts.trim().split(/[T\s]/);
			const hour = rawTime.slice(0, 2);
			if (!date || hour.length < 2) return null;

			const key = `${date} ${hour}:00`;
			if (!validKeys.has(key)) return null;
			return hourly.get(key) ?? null;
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

		const readings = Array.from(hourly.values()).map(
			({ date, time, wl, rf }) => ({
				date,
				time,
				water_level: wl.length
					? Number((wl.reduce((a, b) => a + b, 0) / wl.length).toFixed(2))
					: null,
				rainfall: rf.length
					? Number((Math.max(...rf) - Math.min(...rf)).toFixed(2))
					: null,
			}),
		);

		return {
			station,
			has_water_level: readings.some((r) => r.water_level !== null),
			has_rainfall: readings.some((r) => r.rainfall !== null),
			readings,
		};
	}

	private buildLastEightHourSlots(
		referenceDate: Date,
	): Array<{ date: string; time: string }> {
		const slots: Array<{ date: string; time: string }> = [];
		const kuchingOffsetMs = 8 * 60 * 60 * 1000;

		for (let i = 7; i >= 0; i--) {
			const slotDate = new Date(
				referenceDate.getTime() + kuchingOffsetMs - i * 60 * 60 * 1000,
			);
			const iso = slotDate.toISOString();
			const year = iso.slice(0, 4);
			const month = iso.slice(5, 7);
			const day = iso.slice(8, 10);
			const hour = iso.slice(11, 13);

			slots.push({ date: `${day}-${month}-${year}`, time: `${hour}:00` });
		}

		return slots;
	}

	async getAllStations(): Promise<StationIdDto[]> {
		const [waterStations, rainfallStations] = await Promise.all([
			prisma.ihydroWaterLevelReading.findMany({
				distinct: ["name"],
				select: { name: true },
				orderBy: { name: "asc" },
			}),
			prisma.ihydroRainfallReading.findMany({
				distinct: ["name"],
				select: { name: true },
				orderBy: { name: "asc" },
			}),
		]);

		const stationSet = new Set<string>();

		for (const row of waterStations) {
			const station = row.name?.trim();
			if (station) stationSet.add(station);
		}

		for (const row of rainfallStations) {
			const station = row.name?.trim();
			if (station) stationSet.add(station);
		}

		return Array.from(stationSet)
			.sort((a, b) => a.localeCompare(b))
			.map((station) => ({ station_name: station }));
	}
}
