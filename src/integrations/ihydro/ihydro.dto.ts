export type IhydroTokenCache = {
    accessToken: string | null
    expiresAt: number
}

export type IhydroTokenResponseDto = {
    access_token?: string
    scope?: string
    expires_in?: number | string
    token_type?: string
}

export type ihydroLatestWaterLevelResponseDTO = {
    RecordNo: string
    StationID: string
    StationName: string
    StationType: string
    Division: string
    DivisionID: string
    RiverBasin: string
    Latitude: string
    Longitude: string
    NormalLevel: string
    AlertLevel: string
    WarningLevel: string
    DangerLevel: string
    WLReading: string
    WLStatus: string
    Timestamp: string
}

export type ihydroWaterLevelItem = {
    RecordNo: string
    StationID: string
    StationName: string
    StationType: string
    Division: string
    DivisionID: string
    RiverBasin: string
    Latitude: string
    Longitude: string
    NormalLevel: string
    AlertLevel: string
    WarningLevel: string
    DangerLevel: string
    WLReadingData: WLReadingDataDTO[]
}

export type WLReadingDataDTO = {
    Timestamp: string
    WLReading: string
    WLStatus: string
}

export type ihydroHistoricalWaterLevelResponseDTO = {
    status: boolean
    data: ihydroWaterLevelItem[]
}

export type ihydroLatestRainfallResponseDTO = {
    RecordNo: string
    StationID: string
    StationName: string
    StationType: string
    Division: string
    DivisionID: string
    RiverBasin: string
    Latitude: string
    Longitude: string
    RFHourly: number
    RFHourlyStatus: number
    RFDaily: string
    Timestamp: string
}


export type ihydroRainfallItem = {
    RecordNo: string
    StationID: string
    StationName: string
    StationType: string
    Division: string
    DivisionID: string
    RiverBasin: string
    Latitude: string
    Longitude: string
    RFReadingData: RFReadingData []

}

export type RFReadingData = {
    Timestamp: string
    RFCummReading: string
}
export type ihydroHistoricalRainfallResponseDTO = {
    status: string
    data: ihydroRainfallItem[]
}

export type UpsertiHydroWaterLevelDTO ={
    stationId: string
    name: string
    type: string
    division: string
    divisionId: string
    riverBasin: string
    
    latitude: number
    longitude: number 

    normalLevel: number
    alertLevel: number
    warningLevel: number
    dangerLevel: number

    wlReading: number
    wlStatus: string
    timestamp: string
}

export type UpsertiHydroRainfallDTO ={
    stationId: string
    name: string
    type: string
    division: string
    riverBasin: string

    latitude: number
    longitude: number 

    reading: number
    timestamp: string
}

export type StationStalenessDto = {
	station: string;
	last_water_level_at: string | null;
	last_rainfall_at: string | null;
	last_reading_at: string | null;
	hours_since_last_reading: number | null;
	stale_over_8h: boolean;
}