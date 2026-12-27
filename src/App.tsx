import { useMemo, useState } from "react";
import ErrorBoundary from "./components/ErrorBoundary";
import LocationSelector from "./components/LocationSelector";
import ActivitySelector from "./components/ActivitySelector";
import ConditionsGrid from "./components/ConditionsGrid";
import ForecastChart from "./components/ForecastChart";
import ForecastSummary from "./components/ForecastSummary";
import LoadingState from "./components/LoadingState";
import { useWeather } from "./hooks/useWeather";
import { getConditions, getWeatherPoints } from "./utils/weatherFallbacks";
import type { ActivityId, City } from "./types";
import "./styles.css";

const cities: City[] = [
  { name: "Bangkok, Thailand", latitude: 13.7563, longitude: 100.5018, timezone: "Asia/Bangkok" },
  { name: "Tokyo, Japan", latitude: 35.6762, longitude: 139.6503, timezone: "Asia/Tokyo" },
  { name: "Singapore", latitude: 1.3521, longitude: 103.8198, timezone: "Asia/Singapore" },
  { name: "London, UK", latitude: 51.5072, longitude: -0.1276, timezone: "Europe/London" },
  { name: "New York, USA", latitude: 40.7128, longitude: -74.006, timezone: "America/New_York" },
  { name: "Sydney, Australia", latitude: -33.8688, longitude: 151.2093, timezone: "Australia/Sydney" },
  { name: "Paris, France", latitude: 48.8566, longitude: 2.3522, timezone: "Europe/Paris" },
];

function CloudDecorations() {
  return (
    <div className="cloud-decorations" aria-hidden="true">
      <svg className="floating-cloud cloud-one" viewBox="0 0 120 70" fill="none">
        <path
          d="M25 58C11 58 4 49 4 38C4 27 13 18 25 18C29 5 42 0 54 5C62 8 67 15 69 23C85 16 103 26 103 42C103 51 96 58 85 58H25Z"
          fill="currentColor"
        />
      </svg>

      <svg className="floating-cloud cloud-two" viewBox="0 0 120 70" fill="none">
        <path
          d="M25 58C11 58 4 49 4 38C4 27 13 18 25 18C29 5 42 0 54 5C62 8 67 15 69 23C85 16 103 26 103 42C103 51 96 58 85 58H25Z"
          fill="currentColor"
        />
      </svg>

      <svg className="floating-cloud cloud-three" viewBox="0 0 120 70" fill="none">
        <path
          d="M25 58C11 58 4 49 4 38C4 27 13 18 25 18C29 5 42 0 54 5C62 8 67 15 69 23C85 16 103 26 103 42C103 51 96 58 85 58H25Z"
          fill="currentColor"
        />
      </svg>

      <svg className="floating-cloud cloud-four" viewBox="0 0 120 70" fill="none">
        <path
          d="M25 58C11 58 4 49 4 38C4 27 13 18 25 18C29 5 42 0 54 5C62 8 67 15 69 23C85 16 103 26 103 42C103 51 96 58 85 58H25Z"
          fill="currentColor"
        />
      </svg>
    </div>
  );
}

export default function App() {
  const [city, setCity] = useState<City>(cities[0]);
  const [query, setQuery] = useState("");
  const [activity, setActivity] = useState<ActivityId>("hiking");
  const { forecast, loading, error, updatedAt, refresh } = useWeather(city);
  const conditions = useMemo(() => getConditions(forecast), [forecast]);
  const points = useMemo(() => getWeatherPoints(forecast), [forecast]);

  return (
    <ErrorBoundary>
      <div className="app-shell">
        <header className="site-header">
          <a className="brand" href="/" aria-label="WeatherWise home">
            <span className="brand-mark" aria-hidden="true">W</span>
            <span>WeatherWise</span>
          </a>
          <span className="header-note">
            Make the most of the outdoors
          </span>
        </header>

        {/* Floating clouds behind page content */}
        <CloudDecorations />

        <main className="page-content">
          <section className="hero">
            <p className="eyebrow">Weather-aware activity planner</p>
            <h1>
              Find your <span>outside moment.</span>
            </h1>
            <p className="hero-copy">
              A clear, practical view of local weather to help plan your next outdoor activity.
            </p>
          </section>

          <section className="controls-panel" aria-label="Forecast preferences">
            <LocationSelector
              cities={cities}
              city={city}
              query={query}
              onQueryChange={setQuery}
              onCityChange={setCity}
            />

            <ActivitySelector
              value={activity}
              onChange={setActivity}
            />

            <button
              className="refresh-button"
              type="button"
              onClick={refresh}
              disabled={loading}
              aria-label="Refresh data"
            >
              {loading ? "Updating…" : "↻ Refresh data"}
            </button>
          </section>

          {error && (
            <div className="error-panel" role="alert">
              <strong>We couldn't load the forecast.</strong>
              <p>{error}</p>
              <button type="button" onClick={refresh}>
                Try again
              </button>
            </div>
          )}

          {loading && !forecast ? (
            <LoadingState />
          ) : (
            <>
              <ForecastSummary
                forecast={forecast}
                activity={activity}
                cityName={city.name}
              />

              <ConditionsGrid conditions={conditions} />

              <ErrorBoundary
                fallback={
                  <div className="empty-state" role="status">
                    The chart could not be displayed. Other weather information is still available.
                  </div>
                }
              >
                <ForecastChart points={points} />
              </ErrorBoundary>

              {updatedAt && (
                <p className="updated-note">
                  Forecast retrieved {new Date(updatedAt).toLocaleString()}
                </p>
              )}
            </>
          )}
        </main>

        <footer className="site-footer">
          <span>WeatherWise</span>
          <span>Forecast data provided by Open-Meteo.</span>
        </footer>
      </div>
    </ErrorBoundary>
  );
}