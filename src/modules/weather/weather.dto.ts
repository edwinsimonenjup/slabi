export type WeatherDTO = {
	location: string;
	weather: string;
	temp: number;
	pressure: number;
	humidity: number;
	wind_speed: number;
	wind_degree: number;
	sunrise: number;
	sunset: number;
};

export type locationDTO = {
	location: string;
	lat: number;
	lon: number;
};

export type WaterLevelItemDto = {
  date: string
  time: string
  water_level: number | null
  rainfall: number | null
}

export interface StationWaterLevelDto {
	station: string;
	has_water_level: boolean;
	has_rainfall: boolean;
	readings: WaterLevelItemDto[];
}

export type WaterLevelResponseDto = WaterLevelItemDto[]

export interface StationIdDto {
	station_name: string;
}