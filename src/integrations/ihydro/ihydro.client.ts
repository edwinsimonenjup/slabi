import { env } from "../../config/env";
import type {
    IhydroHistoricalWaterLevelRawDto,
    IhydroTokenCache,
    IhydroTokenResponseDto,
    IhydroHistoricalRainfallRawDto,
    IhydroLatestRainfallRawDto,
    ihydroLatestWaterLevelResponseDTO,
    ihydroHistoricalWaterLevelResponseDTO,
    ihydroLatestRainfallResponseDTO,
    ihydroHistoricalRainfallResponseDTO,
} from "./ihydro.dto";

export default class IhydroClient {
    private tokenCache: IhydroTokenCache = {
        accessToken: null,
        expiresAt: 0,
    };

    private getBasicAuthHeader(): string {
        const raw = `${env.IHYDRO_CONSUMER_KEY}:${env.IHYDRO_CONSUMER_SECRET}`;
        const encoded = Buffer.from(raw).toString("base64");

        return `Basic ${encoded}`;
    }

    async getAccessToken(): Promise<string> {
        if (
            this.tokenCache.accessToken &&
            Date.now() < this.tokenCache.expiresAt - 60_000
        )
            return this.tokenCache.accessToken;


        const tokenUrl = `${env.IHYDRO_BASE_URL}/token`;

        const response = await fetch(tokenUrl, {
            method: "POST",
            headers: {
                Authorization: this.getBasicAuthHeader(),
                Accept: "application/json",
                "Content-Type": "application/x-www-form-urlencoded",
            },
            body: new URLSearchParams({
                grant_type: "client_credentials",
            }),
        });

        if (!response.ok) {
            const errorText = await response.text();

            throw new Error(
                `iHydro token request failed: ${response.status} ${response.statusText} - ${errorText}`,
            );
        }

        const tokenData = (await response.json()) as IhydroTokenResponseDto;
        const accessToken = tokenData.access_token;

        if (!accessToken) {
            throw new Error("iHydro token response does not contain access_token");
        }

        const expiresInSeconds = Number(tokenData.expires_in ?? 3000);

        this.tokenCache = {
            accessToken,
            expiresAt: Date.now() + expiresInSeconds * 1000,
        };

        return accessToken;
    }

    private async fetchFromIhydro<T>(
        endpoint: string,
        accessToken: string,
    ): Promise<T> {
        const url = `${env.IHYDRO_BASE_URL}${endpoint}`;

        let response = await fetch(url, {
            method: "GET",
            headers: {
                Authorization: `Bearer ${accessToken}`,
                Accept: "application/json",
            },
        });

        if (response.status === 401) {
            this.tokenCache = {
                accessToken: null,
                expiresAt: 0,
            };

            const newToken = await this.getAccessToken();

            response = await fetch(url, {
                method: "GET",
                headers: {
                    Authorization: `Bearer ${newToken}`,
                    Accept: "application/json",
                },
            });
        }

        if (!response.ok) {
            const errorText = await response.text();

            throw new Error(
                `iHydro request failed for ${endpoint}: ${response.status} ${response.statusText} - ${errorText}`,
            );
        }

        return (await response.json()) as T;
    }

    //Water Level
    async getLatestWaterLevel(): Promise<ihydroLatestWaterLevelResponseDTO[]> {
        const accessToken = await this.getAccessToken();

        return this.fetchFromIhydro<ihydroLatestWaterLevelResponseDTO[]>(
            "/iHydro/mobilekit/1.0.0/getLatestWL",
            accessToken,
        );
    }

    async getHistoricalWaterLevel(): Promise<ihydroHistoricalWaterLevelResponseDTO> {
        const accessToken = await this.getAccessToken();

        return this.fetchFromIhydro<ihydroHistoricalWaterLevelResponseDTO>(
            "/ihydro-api/mobilekit/1.0.0/waterlevel",
            accessToken,
        );
    }

    // Rainfall
    async getLatestRainfall(): Promise<ihydroLatestRainfallResponseDTO[]> {
        const accessToken = await this.getAccessToken();

        return this.fetchFromIhydro<ihydroLatestRainfallResponseDTO[]>(
            "/iHydro/mobilekit/1.0.0/getLatestRF",
            accessToken,
        );
    }

    async getHistoricalRainfall(): Promise<ihydroHistoricalRainfallResponseDTO> {
        const accessToken = await this.getAccessToken();

        return this.fetchFromIhydro<ihydroHistoricalRainfallResponseDTO>(
            "/ihydro-api/mobilekit/1.0.0/rainfall",
            accessToken,
        );
    }




}
