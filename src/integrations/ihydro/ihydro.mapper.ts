import { ihydroHistoricalRainfallResponseDTO, ihydroHistoricalWaterLevelResponseDTO, ihydroLatestRainfallResponseDTO, ihydroLatestWaterLevelResponseDTO, ihydroRainfallItem, ihydroWaterLevelItem, UpsertiHydroRainfallDTO, UpsertiHydroWaterLevelDTO } from "./ihydro.dto";

export default class IhydroMapper {
    // ihydro.mapper.ts
    parseIhydroTimestamp = (value: string): Date => {
        const [datePart, timePart] = value.trim().split(" ");
        const [dd, mm, yyyy] = datePart.split("-");
        return new Date(`${yyyy}-${mm}-${dd}T${timePart}:00+08:00`);
    };

    mapHistoricalWaterLevel(raws: ihydroHistoricalWaterLevelResponseDTO): UpsertiHydroWaterLevelDTO[] {
        const records = Array.isArray(raws.data) ? raws.data : []
        return records.flatMap((item) => this.mapHistoricalWaterLevelItem(item))
    }

    mapHistoricalRainfall(raws: ihydroHistoricalRainfallResponseDTO): UpsertiHydroRainfallDTO[] {
        const records = Array.isArray(raws.data) ? raws.data : []
        return records.flatMap((item) => this.mapHistoricalRainfallItem(item))
    }

    mapHistoricalWaterLevelItem(raw: ihydroWaterLevelItem): UpsertiHydroWaterLevelDTO[] {
        const readings = Array.isArray(raw.WLReadingData) ? raw.WLReadingData : [];
        return readings.map((item) => ({
            stationId: raw.StationID,
            name: raw.StationName,
            type: raw.StationType,
            division: raw.Division,
            divisionId: raw.DivisionID,
            riverBasin: raw.RiverBasin,
            latitude: Number.parseFloat(raw.Latitude),
            longitude: Number.parseFloat(raw.Longitude),
            normalLevel: Number.parseFloat(raw.NormalLevel),
            alertLevel: Number.parseFloat(raw.AlertLevel),
            warningLevel: Number.parseFloat(raw.WarningLevel),
            dangerLevel: Number.parseFloat(raw.DangerLevel),
            wlReading: Number.parseFloat(String(item.WLReading)),
            wlStatus: item.WLStatus,
            timestamp: item.Timestamp,
        }));
    }

    //Latest data
    mapHistoricalRainfallItem(raw: ihydroRainfallItem): UpsertiHydroRainfallDTO[] {
        const readings = Array.isArray(raw.RFReadingData) ? raw.RFReadingData : [];
        return readings.map((item) => ({
            stationId: raw.StationID,
            name: raw.StationName,
            type: raw.StationType,
            division: raw.Division,
            riverBasin: raw.RiverBasin,
            latitude: Number.parseFloat(raw.Latitude),
            longitude: Number.parseFloat(raw.Longitude),
            reading: Number.parseFloat(item.RFCummReading),
            timestamp: item.Timestamp,
        }))
    }

    mapLatestWaterLevel(raw: ihydroLatestWaterLevelResponseDTO[]): UpsertiHydroWaterLevelDTO[] {
        const readings = Array.isArray(raw) ? raw : [];
        return readings.map((item) => ({
            stationId: item.StationID,
            name: item.StationName,
            type: item.StationType,
            division: item.Division,
            divisionId: item.DivisionID,
            riverBasin: item.RiverBasin,
            latitude: Number.parseFloat(item.Latitude),
            longitude: Number.parseFloat(item.Longitude),
            normalLevel: Number.parseFloat(item.NormalLevel),
            alertLevel: Number.parseFloat(item.AlertLevel),
            warningLevel: Number.parseFloat(item.WarningLevel),
            dangerLevel: Number.parseFloat(item.DangerLevel),
            wlReading: Number.parseFloat(item.WLReading),
            wlStatus: item.WLStatus,
            timestamp: item.Timestamp,
        }))
    }

    mapLatestRainfall(raw: ihydroLatestRainfallResponseDTO[]): UpsertiHydroRainfallDTO[] {
        const readings = Array.isArray(raw) ? raw : [];
        return readings.map((item) => ({
            stationId: item.StationID,
            name: item.StationName,
            type: item.StationType,
            division: item.Division,
            riverBasin: item.RiverBasin,
            latitude: Number.parseFloat(item.Latitude),
            longitude: Number.parseFloat(item.Longitude),
            reading: Number.parseFloat(item.RFDaily),
            timestamp: item.Timestamp,
        }))
    }


}