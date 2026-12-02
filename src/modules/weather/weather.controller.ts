import type { NextFunction, Request, Response } from "express";
import WeatherService from "./weather.service";
import { WaterLevelQuery } from "./weather.validator";


const service = new WeatherService();

export default class WeatherController {
	async getLocation(_req: Request, res: Response) {
		const data = await service.getLocation();
		return res.status(200).json({
			success: true,
			message: "Location list retrieved successfully",
			data,
		});
	}

	async getDetails(req: Request, res: Response) {
		const { location } = req.body;
		const data = await service.getDetails(location);
		return res.status(200).json({
			success: true,
			message: "Weather details retrieved successfully",
			data,
		});
	}

	async getStationList(req: Request, res: Response) {
		const data = await service.getAllStations();
		return res.status(200).json({
			success: true,
			message: "List of station retrieved successfully",
			data,
		});
	}

	async getStationDetail(
		_req: Request,
		res: Response,
		next: NextFunction,
	): Promise<void> {
		try {
			const { station } = res.locals.query as WaterLevelQuery;
			const readings = await service.getWaterLevel(station);

			res.status(200).json({
				status: "success",
				data: {
					station,
					readings,
				},
			});
		} catch (error) {
			next(error);
		}
	}
}
