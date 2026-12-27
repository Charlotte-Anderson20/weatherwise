import type { City, ForecastResponse } from "./types";

const FORECAST_URL = "https://api.open-meteo.com/v1/forecast";
const NASA_POWER_URL = "https://power.larc.nasa.gov/api/temporal/daily/point";

export async function getForecast(city: City, signal?: AbortSignal): Promise<ForecastResponse> {
  const params = new URLSearchParams({
    latitude: String(city.latitude),
    longitude: String(city.longitude),
    hourly: "temperature_2m,precipitation_probability,wind_speed_10m,relative_humidity_2m,weather_code",
    forecast_days: "3",
    timezone: city.timezone || "auto",
  });

  const response = await fetch(`${FORECAST_URL}?${params.toString()}`, { signal });
  if (!response.ok) throw new Error(`Weather service returned ${response.status}.`);
  const data = await response.json();

  if (!data?.hourly?.time || !Array.isArray(data.hourly.time)) {
    throw new Error("The weather service returned incomplete forecast data.");
  }

  return {
    hourly: {
      time: data.hourly.time,
      temperature_2m: data.hourly.temperature_2m ?? [],
      precipitation_probability: data.hourly.precipitation_probability ?? [],
      wind_speed_10m: data.hourly.wind_speed_10m ?? [],
      relative_humidity_2m: data.hourly.relative_humidity_2m ?? [],
      weather_code: data.hourly.weather_code ?? [],
    },
    timezone: data.timezone,
    updated: new Date().toISOString(),
  };
}

export interface NasaPowerResponse {
  T2M?: Record<string, number>;
  RH2M?: Record<string, number>;
  PRECTOTCORR?: Record<string, number>;
  WS10M?: Record<string, number>;
}

export async function getNasaPower(city: City, signal?: AbortSignal): Promise<NasaPowerResponse> {
  const end = new Date();
  const start = new Date(end);
  start.setDate(start.getDate() - 6);
  const ymd = (date: Date) =>
    `${date.getUTCFullYear()}${String(date.getUTCMonth() + 1).padStart(2, "0")}${String(date.getUTCDate()).padStart(2, "0")}`;

  const params = new URLSearchParams({
    parameters: "T2M,RH2M,PRECTOTCORR,WS10M",
    community: "RE",
    longitude: String(city.longitude),
    latitude: String(city.latitude),
    start: ymd(start),
    end: ymd(end),
    format: "JSON",
  });

  const response = await fetch(`${NASA_POWER_URL}?${params.toString()}`, { signal });
  if (!response.ok) throw new Error(`NASA POWER returned ${response.status}.`);
  const data = await response.json();
  return data?.properties?.parameter ?? {};
}
