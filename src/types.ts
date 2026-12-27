export type ActivityId = "hiking" | "cycling" | "running" | "picnic" | "beach" | "camping";

export interface City {
  name: string;
  latitude: number;
  longitude: number;
  timezone: string;
}

export interface HourlyForecast {
  time: string[];
  temperature_2m: number[];
  precipitation_probability: number[];
  wind_speed_10m: number[];
  relative_humidity_2m: number[];
  weather_code: number[];
}

export interface ForecastResponse {
  hourly: HourlyForecast;
  timezone?: string;
  updated: string;
}

export interface WeatherPoint {
  time: string;
  temperature: number | null;
  precipitation: number | null;
  wind: number | null;
  humidity: number | null;
  weatherCode: number | null;
}

export interface Condition {
  id: string;
  label: string;
  value: string;
  detail: string;
  status: "good" | "moderate" | "poor" | "neutral";
  icon: "temperature" | "rain" | "wind" | "humidity";
}

export interface ActivityOption {
  id: ActivityId;
  label: string;
  description: string;
}

export interface WeatherState {
  forecast: ForecastResponse | null;
  loading: boolean;
  error: string | null;
  updatedAt: string | null;
}
