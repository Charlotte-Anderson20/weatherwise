import type { Condition, ForecastResponse, WeatherPoint } from "../types";

export function isFiniteNumber(value: unknown): value is number {
  return typeof value === "number" && Number.isFinite(value);
}

export function formatValue(
  value: number | null | undefined,
  unit = "",
  digits = 0
): string {
  if (!isFiniteNumber(value)) return "Unavailable";
  return `${value.toFixed(digits)}${unit}`;
}

export function safeArrayValue(
  values: number[] | undefined,
  index: number
): number | null {
  const value = values?.[index];
  return isFiniteNumber(value) ? value : null;
}

export function getWeatherPoints(
  forecast: ForecastResponse | null
): WeatherPoint[] {
  if (!forecast?.hourly?.time?.length) return [];
  const hourly = forecast.hourly;

  return hourly.time.map((time, index) => ({
    time,
    temperature: safeArrayValue(hourly.temperature_2m, index),
    precipitation: safeArrayValue(hourly.precipitation_probability, index),
    wind: safeArrayValue(hourly.wind_speed_10m, index),
    humidity: safeArrayValue(hourly.relative_humidity_2m, index),
    weatherCode: safeArrayValue(hourly.weather_code, index),
  }));
}

export function getConditions(
  forecast: ForecastResponse | null
): Condition[] {
  const points = getWeatherPoints(forecast);
  const current = points[0];

  if (!current) {
    return [
      { id: "temperature", label: "Temperature", value: "Unavailable", detail: "No current reading", status: "neutral", icon: "temperature" },
      { id: "rain", label: "Rain chance", value: "Unavailable", detail: "No current reading", status: "neutral", icon: "rain" },
      { id: "wind", label: "Wind speed", value: "Unavailable", detail: "No current reading", status: "neutral", icon: "wind" },
      { id: "humidity", label: "Humidity", value: "Unavailable", detail: "No current reading", status: "neutral", icon: "humidity" },
    ];
  }

  const status = (value: number | null, goodMax: number, moderateMax: number) =>
    value === null ? "neutral" : value <= goodMax ? "good" : value <= moderateMax ? "moderate" : "poor";

  return [
    { id: "temperature", label: "Temperature", value: formatValue(current.temperature, "°C"), detail: "Current hourly reading", status: current.temperature === null ? "neutral" : current.temperature >= 16 && current.temperature <= 29 ? "good" : "moderate", icon: "temperature" },
    { id: "rain", label: "Rain chance", value: formatValue(current.precipitation, "%"), detail: "Hourly precipitation probability", status: status(current.precipitation, 20, 55), icon: "rain" },
    { id: "wind", label: "Wind speed", value: formatValue(current.wind, " km/h"), detail: "10 m wind speed", status: status(current.wind, 20, 35), icon: "wind" },
    { id: "humidity", label: "Humidity", value: formatValue(current.humidity, "%"), detail: "Relative humidity", status: current.humidity === null ? "neutral" : current.humidity <= 75 ? "good" : "moderate", icon: "humidity" },
  ];
}

export function describeWeatherCode(code: number | null): string {
  if (code === null) return "Conditions unavailable";
  if (code === 0) return "Clear sky";
  if ([1, 2].includes(code)) return "Mainly clear";
  if (code === 3) return "Overcast";
  if ([45, 48].includes(code)) return "Fog";
  if ([51, 53, 55, 56, 57].includes(code)) return "Drizzle";
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return "Rain";
  if ([71, 73, 75, 77, 85, 86].includes(code)) return "Snow";
  if ([95, 96, 99].includes(code)) return "Thunderstorm";
  return "Variable conditions";
}

export function formatHour(iso: string): string {
  const date = new Date(iso);
  return Number.isNaN(date.getTime())
    ? "--"
    : new Intl.DateTimeFormat(undefined, { hour: "numeric" }).format(date);
}
