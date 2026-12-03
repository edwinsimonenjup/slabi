import cron from "node-cron";
import app from "./app";
import appConfig from "./config/app.config";
import { env } from "./config/env";
import OpenWeatherService from "./integrations/open-weather/open-weather.service";
import { prisma } from "./lib/prisma";
import logger from "./utils/logger";
import ihydroService from "./integrations/ihydro/ihydro.service";
import { StationStalenessService } from "./integrations/ihydro/ihydro.report";

const openWeatherService = new OpenWeatherService();
const iHydroService = new ihydroService();
const stalenessService = new StationStalenessService();

let activeWeatherJob: Promise<unknown> | null = null;
let activeIHydroJob: Promise<unknown> | null = null;

const weatherCron = cron.schedule("*/30 * * * *", () => {
	if (activeWeatherJob) return;

	logger.info("Initiating get current weather data...");
	activeWeatherJob = openWeatherService
		.insertCurrentWeather()
		.then(() => logger.info("Get current weather data."))
		.catch((err) => logger.error("Get current weather insertion failed:", err))
		.finally(() => {
			activeWeatherJob = null;
		});
});

// Create the 15-minute task without starting it until initial historical sync completes
const iHydroCurrentCron = cron.createTask("*/15 * * * *", () => {
	if (activeIHydroJob) return;

	logger.info("Initiating get current iHydro data...");
	activeIHydroJob = iHydroService
		.insertCurrentData()
		.then(() => logger.info("Get current iHydro data completed."))
		.catch((err) => logger.error("Get current iHydro insertion failed:", err))
		.finally(() => {
			activeIHydroJob = null;
		});
});

// Optional: Daily reconciliation backfill (03:00 AM) to heal any missed intervals
const iHydroReconcileCron = cron.createTask("0 3 * * *", () => {
	if (activeIHydroJob) return;

	logger.info("Initiating scheduled iHydro historical reconciliation...");
	activeIHydroJob = iHydroService
		.insertHistoricalData()
		.then(() => logger.info("iHydro historical reconciliation completed."))
		.catch((err) => logger.error("iHydro historical reconciliation failed:", err))
		.finally(() => {
			activeIHydroJob = null;
		});
});

const server = app.listen(appConfig.port, () => {
	console.log(`${appConfig.name} running on ${appConfig.url}`);
	logger.info(`${env.APP_NAME} running on port ${env.PORT} (${env.NODE_ENV})`);

	logger.info("Initiating startup iHydro historical backfill...");
	activeIHydroJob = iHydroService
		.insertHistoricalData()
		.then(() => logger.info("Startup iHydro historical backfill completed."))
		.catch((err) => logger.error("Startup iHydro historical backfill failed:", err))
		.finally(() => {
			activeIHydroJob = null;
			iHydroCurrentCron.start();
			iHydroReconcileCron.start();
			stalenessService.exportStaleStationsReport(8);
			logger.info("iHydro scheduled jobs started (15m current + daily backfill).");
		});
	
});

const shutdown = (signal: string) => {
	logger.info(`${signal} received, shutting down gracefully...`);
	setTimeout(() => process.exit(1), 10_000).unref(); // Safety net if a connection hangs

	weatherCron.stop();
	iHydroCurrentCron.stop();
	iHydroReconcileCron.stop();
	server.close(async () => {
		await prisma.$disconnect();
		process.exit(0);
	});
};

process.on("SIGTERM", () => shutdown("SIGTERM"));
process.on("SIGINT", () => shutdown("SIGINT"));
