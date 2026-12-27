import { useCallback, useEffect, useState } from "react";
import { getForecast } from "../api";
import type { City, ForecastResponse, WeatherState } from "../types";

export function useWeather(city: City) {
  const [state, setState] = useState<WeatherState>({
    forecast: null,
    loading: true,
    error: null,
    updatedAt: null,
  });
  const [refreshKey, setRefreshKey] = useState(0);

  const refresh = useCallback(() => setRefreshKey((key) => key + 1), []);

  useEffect(() => {
    const controller = new AbortController();
    let active = true;

    setState((previous) => ({
      ...previous,
      loading: true,
      error: null,
    }));

    getForecast(city, controller.signal)
      .then((forecast: ForecastResponse) => {
        if (!active) return;
        setState({
          forecast,
          loading: false,
          error: null,
          updatedAt: forecast.updated,
        });
      })
      .catch((error: unknown) => {
        if (!active || (error instanceof Error && error.name === "AbortError")) return;
        setState((previous) => ({
          ...previous,
          loading: false,
          error: error instanceof Error ? error.message : "Unable to load weather data.",
        }));
      });

    return () => {
      active = false;
      controller.abort();
    };
  }, [city, refreshKey]);

  return { ...state, refresh };
}
