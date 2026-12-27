
export type Hour = {
  time: string;
  temperature: number;
  precipitation: number;
  wind: number;
  humidity: number;
  code: number;
};

const API_CONFIG = {
  openMeteoBaseUrl:
    import.meta.env.VITE_OPEN_METEO_BASE_URL ||
    "https://api.open-meteo.com/v1/forecast",

  nasaPowerBaseUrl:
    import.meta.env.VITE_NASA_POWER_BASE_URL ||
    "https://power.larc.nasa.gov/api/temporal/daily/point",

  forecastDays: Number(import.meta.env.VITE_FORECAST_DAYS || 3),

  timezone: import.meta.env.VITE_FORECAST_TIMEZONE || "auto",

  openMeteoHourly:
    import.meta.env.VITE_OPEN_METEO_HOURLY ||
    "temperature_2m,precipitation_probability,wind_speed_10m,relative_humidity_2m,weather_code",

  openMeteoDaily:
    import.meta.env.VITE_OPEN_METEO_DAILY || "sunrise,sunset",

  nasaParameters:
    import.meta.env.VITE_NASA_POWER_PARAMETERS ||
    "T2M,RH2M,PRECTOTCORR,WS10M",

  nasaCommunity:
    import.meta.env.VITE_NASA_POWER_COMMUNITY || "RE",
};

export async function getForecast(lat: number, lon: number) {
  const params = new URLSearchParams({
    latitude: String(lat),
    longitude: String(lon),
    hourly: API_CONFIG.openMeteoHourly,
    daily: API_CONFIG.openMeteoDaily,
    timezone: API_CONFIG.timezone,
    forecast_days: String(API_CONFIG.forecastDays),
  });

  const url = `${API_CONFIG.openMeteoBaseUrl}?${params.toString()}`;

  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("Weather provider is temporarily unavailable.");
  }

  const data = await res.json();

  return {
    hourly: data.hourly,
    daily: data.daily,
    timezone: data.timezone,
    updated: new Date().toISOString(),
  };
}

export async function getNasaPower(lat: number, lon: number) {
  const date = new Date();

  // NASA POWER daily data may not be available for the current day.
  const end = new Date(date.getTime() - 86400000);
  const start = new Date(end.getTime() - 6 * 86400000);

  const formatDate = (value: Date) =>
    `${value.getUTCFullYear()}${String(value.getUTCMonth() + 1).padStart(
      2,
      "0"
    )}${String(value.getUTCDate()).padStart(2, "0")}`;

  const params = new URLSearchParams({
    parameters: API_CONFIG.nasaParameters,
    community: API_CONFIG.nasaCommunity,
    longitude: String(lon),
    latitude: String(lat),
    start: formatDate(start),
    end: formatDate(end),
    format: "JSON",
  });

  const url = `${API_CONFIG.nasaPowerBaseUrl}?${params.toString()}`;

  const res = await fetch(url);

  if (!res.ok) {
    throw new Error("NASA POWER dataset could not be reached.");
  }

  const data = await res.json();

  return data.properties.parameter;
}
