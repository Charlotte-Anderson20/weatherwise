
import { useEffect, useMemo, useState } from "react";
import type { CSSProperties } from "react";
import { motion } from "framer-motion";
import {
  Activity,
  ArrowUpRight,
  CalendarDays,
  Check,
  CloudSun,
  Compass,
  Database,
  Footprints,
  MapPin,
  RefreshCw,
  Search,
  ShieldAlert,
  Wind,
  Bike,
  Sun,
  CloudRain,
  Clock,
  Info,
  Leaf,
  LoaderCircle,
} from "lucide-react";
import { getForecast, getNasaPower } from "./api";
import {
  suitabilityScore,
  scoreLabel,
  type Activity as OutdoorActivity,
} from "./scoring";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

// --------------------------------------------------
// Types
// --------------------------------------------------

interface City {
  name: string;
  lat: number;
  lon: number;
}

interface HourlyForecast {
  time: string[];
  temperature_2m: number[];
  precipitation_probability: number[];
  wind_speed_10m: number[];
  relative_humidity_2m: number[];
  weather_code: number[];
}

interface ForecastData {
  hourly: HourlyForecast;
  updated: string;
}

interface NasaPowerData {
  properties?: {
    parameter?: Record<string, Record<string, number>>;
  };
  [key: string]: unknown;
}

interface HourlyCondition {
  time: string;
  temperature: number;
  precipitation: number;
  wind: number;
  humidity: number;
  code: number;
}

interface ScoredCondition extends HourlyCondition {
  score: number;
}

type ScoreRingStyle = CSSProperties & {
  "--score": number;
};

// --------------------------------------------------
// Constants
// --------------------------------------------------

const cities: City[] = [
  { name: "Bangkok, Thailand", lat: 13.7563, lon: 100.5018 },
  { name: "Chiang Mai, Thailand", lat: 18.7883, lon: 98.9853 },
  { name: "Singapore", lat: 1.3521, lon: 103.8198 },
  { name: "Tokyo, Japan", lat: 35.6762, lon: 139.6503 },
  { name: "London, UK", lat: 51.5072, lon: -0.1276 },
  { name: "New York, USA", lat: 40.7128, lon: -74.006 },
];

const activities: OutdoorActivity[] = [
  "hiking",
  "cycling",
  "outdoor event",
];

const icons = [Footprints, Bike, Activity];

// --------------------------------------------------
// Component
// --------------------------------------------------

export default function App() {
  const [city, setCity] = useState<City>(cities[0]);
  const [activity, setActivity] =
    useState<OutdoorActivity>("hiking");

  const [forecast, setForecast] =
    useState<ForecastData | null>(null);

  const [nasa, setNasa] =
    useState<NasaPowerData | null>(null);

  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [query, setQuery] = useState("");
  const [refresh, setRefresh] = useState(0);

  // --------------------------------------------------
  // Load weather and NASA data
  // --------------------------------------------------

  async function load(): Promise<void> {
    setLoading(true);
    setError("");

    try {
      const [f, n] = await Promise.allSettled([
        getForecast(city.lat, city.lon),
        getNasaPower(city.lat, city.lon),
      ]);

      if (f.status === "fulfilled") {
        setForecast(f.value);
      } else {
        throw f.reason;
      }

      if (n.status === "fulfilled") {
        setNasa(n.value);
      } else {
        setNasa(null);
      }
    } catch (e: unknown) {
      const message =
        e instanceof Error
          ? e.message
          : "Could not load weather data.";

      setError(message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    void load();
  }, [city, refresh]);

  // --------------------------------------------------
  // Extract next 24 hours
  // --------------------------------------------------

  const hours = useMemo<HourlyCondition[]>(() => {
    if (!forecast) return [];

    const h = forecast.hourly;
    const now = new Date();

    let start = h.time.findIndex(
      (t) => new Date(t) >= now
    );

    if (start < 0) start = 0;

    const count = Math.min(
      24,
      Math.max(0, h.time.length - start)
    );

    return Array.from(
      { length: count },
      (_, i): HourlyCondition => {
        const j = start + i;

        return {
          time: h.time[j]?.slice(11, 16) ?? "",
          temperature: h.temperature_2m[j] ?? 0,
          precipitation:
            h.precipitation_probability[j] ?? 0,
          wind: h.wind_speed_10m[j] ?? 0,
          humidity: h.relative_humidity_2m[j] ?? 0,
          code: h.weather_code[j] ?? 0,
        };
      }
    ).filter((x) => x.time.length > 0);
  }, [forecast]);

  // --------------------------------------------------
  // Activity suitability scores
  // --------------------------------------------------

  const scored = useMemo<ScoredCondition[]>(
    () =>
      hours.map((h) => ({
        ...h,
        score: suitabilityScore(
          {
            temperature: h.temperature,
            precipitation: h.precipitation / 10,
            wind: h.wind,
            humidity: h.humidity,
          },
          activity
        ),
      })),
    [hours, activity]
  );

  const best = useMemo(
    () =>
      scored
        .filter((x) => x.score >= 60)
        .sort((a, b) => b.score - a.score)
        .slice(0, 3),
    [scored]
  );

  const current = scored[0];

  const avg = hours.length
    ? Math.round(
        hours.reduce(
          (sum, h) =>
            sum +
            suitabilityScore(
              {
                temperature: h.temperature,
                precipitation: h.precipitation / 10,
                wind: h.wind,
                humidity: h.humidity,
              },
              activity
            ),
          0
        ) / hours.length
      )
    : 0;

  // --------------------------------------------------
  // Location search
  // --------------------------------------------------

  const filtered = cities.filter((c) =>
    c.name.toLowerCase().includes(query.toLowerCase())
  );

  // --------------------------------------------------
  // Render
  // --------------------------------------------------

  return (
    <div className="app">
      <header className="topbar">
        <a className="brand" href="#">
          <span className="brand-icon">
            <CloudSun size={22} />
          </span>
          Weather<span>Wise</span>
        </a>

        <nav>
          <a href="#planner">Planner</a>
          <a href="#insights">Insights</a>
          <a href="#data">Data sources</a>
        </nav>

        <div className="live">
          <span /> Live forecast
        </div>
      </header>

      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow">
              <Leaf size={15} /> OUTDOOR INTELLIGENCE
            </div>

            <h1>
              Make the most of
              <br />
              <em>every forecast.</em>
            </h1>

            <p>
              Find your best outdoor window with weather data,
              environmental insights and transparent activity scoring.
            </p>

            <div className="hero-actions">
              <a className="primary" href="#planner">
                Plan an activity <ArrowUpRight size={17} />
              </a>

              <span>
                <ShieldAlert size={15} /> Planning guidance, not
                emergency alerts
              </span>
            </div>
          </div>

          <div className="hero-art">
            <div className="sun-disc">
              <Sun size={56} />
            </div>

            <div className="cloud cloud-one" />
            <div className="cloud cloud-two" />
            <div className="hill hill-back" />
            <div className="hill hill-front" />

            <div className="art-label">
              <span>YOUR DAY, OUTSIDE</span>
              <b>Forecast with purpose</b>
            </div>
          </div>
        </section>

        <section className="planner-section" id="planner">
          <div className="section-head">
            <div>
              <div className="eyebrow">YOUR ACTIVITY PLAN</div>
              <h2>Where are you headed?</h2>
            </div>

            <button
              className="refresh"
              onClick={() => setRefresh((x) => x + 1)}
              disabled={loading}
            >
              <RefreshCw size={16} /> Refresh data
            </button>
          </div>

          <div className="controls">
            
            <div className="location-control">
              <label htmlFor="location-search">
                <MapPin size={15} /> LOCATION
              </label>

              <div className="select-wrap">
                <Search size={16} aria-hidden="true" />

                <input
                  id="location-search"
                  type="search"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder={`Search locations...`}
                  aria-label="Search locations"
                  autoComplete="off"
                />

                <select
                  value={filtered.some((c) => c.name === city.name) ? city.name : ""}
                  onChange={(e) => {
                    const selectedCity = cities.find(
                      (c) => c.name === e.target.value
                    );

                    if (selectedCity) {
                      setCity(selectedCity);
                      setQuery("");
                    }
                  }}
                  aria-label="Choose location"
                >
                  <option value="" disabled>
                    {filtered.length ? "Choose a location" : "No matching locations"}
                  </option>

                  {filtered.map((c) => (
                    <option key={c.name} value={c.name}>
                      {c.name}
                    </option>
                  ))}
                </select>
              </div>

              {query && (
                <p className="search-feedback" aria-live="polite">
                  {filtered.length
                    ? `${filtered.length} location${filtered.length === 1 ? "" : "s"} found`
                    : "No locations match your search"}
                </p>
              )}
            </div>


            <div className="activity-control">
              <label>
                <Compass size={15} /> ACTIVITY
              </label>

              <div className="activity-options">
                {activities.map((a, i) => {
                  const I = icons[i];

                  return (
                    <button
                      className={activity === a ? "selected" : ""}
                      onClick={() => setActivity(a)}
                      key={a}
                    >
                      <I size={17} />

                      <span>
                        {a === "outdoor event"
                          ? "Event"
                          : a[0].toUpperCase() + a.slice(1)}
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>
          </div>

          {error && (
            <div className="error">
              <Info size={18} />

              <div>
                <b>Forecast unavailable</b>

                <p>
                  {error} Try refreshing or selecting another
                  location. Cached data is not presented as current.
                </p>
              </div>
            </div>
          )}

          {loading ? (
            <div className="loading">
              <LoaderCircle className="spin" />
              <span>
                Gathering forecast and environmental data…
              </span>
            </div>
          ) : (
            forecast && (
              <>
                <div className="dashboard-grid">
                  <motion.div
                    className="score-card"
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                  >
                    <div className="card-top">
                      <span>ACTIVITY OUTLOOK</span>

                      <span className="tiny-live">
                        <i /> TODAY
                      </span>
                    </div>

                    <div className="score-main">
                      <div>
                        <strong>{avg}</strong>
                        <small>/ 100</small>
                      </div>

                      <div
                        className="score-ring"
                        style={
                          {
                            "--score": avg,
                          } as ScoreRingStyle
                        }
                      >
                        <span>{scoreLabel(avg)}</span>
                      </div>
                    </div>

                    <p className="score-description">
                      Overall suitability for <b>{activity}</b> across
                      the next 24 hours.
                    </p>

                    <div className="score-meter">
                      <span style={{ width: `${avg}%` }} />
                    </div>

                    <div className="score-foot">
                      <span>
                        <Check size={14} /> Weather-based score
                      </span>

                      <span>
                        Updated{" "}
                        {new Date(
                          forecast.updated
                        ).toLocaleTimeString([], {
                          hour: "2-digit",
                          minute: "2-digit",
                        })}
                      </span>
                    </div>
                  </motion.div>

                  <div className="conditions-card">
                    <div className="card-top">
                      <span>RIGHT NOW</span>

                      <span className="condition-icon">
                        <CloudSun size={19} />
                      </span>
                    </div>

                    <div className="condition-value">
                      {current?.temperature.toFixed(0)}
                      <sup>°C</sup>
                    </div>

                    <p className="condition-caption">
                      Temperature · feels like conditions
                    </p>

                    <div className="condition-row">
                      <div>
                        <CloudRain />
                        <span>Rain chance</span>
                        <b>{current?.precipitation}%</b>
                      </div>

                      <div>
                        <Wind />
                        <span>Wind</span>
                        <b>{current?.wind} km/h</b>
                      </div>

                      <div>
                        <Activity />
                        <span>Humidity</span>
                        <b>{current?.humidity}%</b>
                      </div>
                    </div>
                  </div>
                </div>

                <div className="recommendations">
                  <div className="subhead">
                    <div>
                      <div className="eyebrow">GOOD WINDOWS</div>
                      <h3>Best times to head out</h3>
                    </div>

                    <span className="muted-tag">
                      <CalendarDays size={14} /> Next 24 hours
                    </span>
                  </div>

                  {best.length ? (
                    best.map((h, i) => (
                      <div className="window-row" key={h.time}>
                        <div className="window-time">
                          <Clock size={16} />
                          <b>{h.time}</b>
                        </div>

                        <div className="window-weather">
                          <Sun size={18} />
                          <span>{h.temperature.toFixed(0)}°C</span>

                          <small>
                            {h.precipitation}% rain · {h.wind} km/h
                            wind
                          </small>
                        </div>

                        <div className="window-score">
                          <b>{h.score}</b>
                          <span>Suitability</span>
                        </div>

                        <div className="window-badge">
                          {i === 0 ? "Top pick" : "Good window"}
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="no-window">
                      <Info size={18} /> No high-scoring window found
                      in the next 24 hours. Consider a flexible plan
                      or indoor alternative.
                    </div>
                  )}
                </div>

                <div className="chart-card" id="insights">
                  <div className="subhead">
                    <div>
                      <div className="eyebrow">
                        HOURLY CONDITIONS
                      </div>
                      <h3>Weather at a glance</h3>
                    </div>

                    <span className="chart-legend">
                      <i /> Temperature °C
                    </span>
                  </div>

                  <div className="chart">
                    <ResponsiveContainer width="100%" height="100%">
                      <AreaChart data={hours}>
                        <defs>
                          <linearGradient
                            id="tempFill"
                            x1="0"
                            y1="0"
                            x2="0"
                            y2="1"
                          >
                            <stop
                              offset="0%"
                              stopColor="#e6a35c"
                              stopOpacity={0.25}
                            />
                            <stop
                              offset="100%"
                              stopColor="#e6a35c"
                              stopOpacity={0}
                            />
                          </linearGradient>
                        </defs>

                        <CartesianGrid
                          strokeDasharray="3 5"
                          vertical={false}
                          stroke="#e8ece8"
                        />

                        <XAxis
                          dataKey="time"
                          tick={{
                            fontSize: 11,
                            fill: "#8a948e",
                          }}
                          interval={3}
                        />

                        <YAxis
                          tick={{
                            fontSize: 11,
                            fill: "#8a948e",
                          }}
                          width={30}
                        />

                        <Tooltip
                          contentStyle={{
                            borderRadius: 12,
                            border: "1px solid #e5eae5",
                            fontSize: 12,
                          }}
                        />

                        <Area
                          type="monotone"
                          dataKey="temperature"
                          stroke="#d98a42"
                          strokeWidth={2.5}
                          fill="url(#tempFill)"
                          name="Temperature"
                        />
                      </AreaChart>
                    </ResponsiveContainer>
                  </div>

                  <div className="chart-note">
                    <Info size={14} /> Hourly forecast values;
                    precipitation is probability (%), wind is km/h
                    and humidity is relative (%).
                  </div>
                </div>
              </>
            )
          )}
        </section>

        <section className="explain">
          <div className="explain-intro">
            <div className="eyebrow">
              TRANSPARENT BY DESIGN
            </div>

            <h2>
              Know <em>why</em> it's a good day.
            </h2>

            <p>
              WeatherWise turns raw conditions into an
              easy-to-understand activity score. No mystery ratings—
              just practical factors you can review.
            </p>
          </div>

          <div className="factor-list">
            <div>
              <span className="factor-icon amber">
                <Sun />
              </span>

              <div>
                <b>Temperature comfort</b>
                <p>
                  Rewards activity-friendly temperatures and gently
                  penalizes heat or cold.
                </p>
              </div>

              <span className="factor-weight">
                Activity-specific
              </span>
            </div>

            <div>
              <span className="factor-icon blue">
                <CloudRain />
              </span>

              <div>
                <b>Precipitation</b>
                <p>
                  Rain probability lowers the score because wet
                  conditions can disrupt plans.
                </p>
              </div>

              <span className="factor-weight">
                High impact
              </span>
            </div>

            <div>
              <span className="factor-icon green">
                <Wind />
              </span>

              <div>
                <b>Wind & humidity</b>
                <p>
                  Wind and high humidity can affect comfort,
                  exertion and event setup.
                </p>
              </div>

              <span className="factor-weight">
                Moderate impact
              </span>
            </div>
          </div>
        </section>

        <section className="data-section" id="data">
          <div className="eyebrow">
            OPEN DATA, REAL CONTEXT
          </div>

          <h2>Forecasts meet climate insights.</h2>

          <div className="data-cards">
            <article>
              <div className="data-icon">
                <CloudSun />
              </div>

              <h3>Live weather forecast</h3>

              <p>
                Hourly temperature, precipitation probability,
                wind speed, humidity and daily sunrise/sunset.
              </p>

              <a
                href="https://open-meteo.com/"
                target="_blank"
                rel="noreferrer"
              >
                Open-Meteo API <ArrowUpRight size={14} />
              </a>

              <span className="source-tag">
                Forecast · updates frequently
              </span>
            </article>

            <article>
              <div className="data-icon nasa">
                <Database />
              </div>

              <h3>NASA POWER climate data</h3>

              <p>
                NASA Earth-observation-derived daily temperature,
                humidity, precipitation and wind for recent days.
              </p>

              <a
                href="https://power.larc.nasa.gov/"
                target="_blank"
                rel="noreferrer"
              >
                NASA POWER <ArrowUpRight size={14} />
              </a>

              <span className="source-tag">
                Historical context · daily
              </span>
            </article>
          </div>

          <div className="nasa-insight">
            {nasa ? (
              <>
                <Database size={17} />

                <span>
                  <b>NASA dataset connected.</b> Recent daily
                  environmental values are available for this
                  location. This climate context is separate from
                  the hourly forecast score.
                </span>
              </>
            ) : (
              <>
                <Database size={17} />

                <span>
                  <b>NASA data status:</b>{" "}
                  {loading
                    ? "Loading NASA POWER…"
                    : "NASA POWER is temporarily unavailable. Live weather planning remains available."}
                </span>
              </>
            )}
          </div>
        </section>

        <div className="safety-note">
          <ShieldAlert size={20} />

          <div>
            <b>Planning support, not an emergency service</b>

            <p>
              Suitability scores are estimates and may not reflect
              local hazards. Check official weather warnings, park
              guidance and local authorities before going outdoors.
              Forecast uncertainty increases further into the future;
              conditions can change quickly.
            </p>
          </div>
        </div>
      </main>

      <footer>
        <a className="brand" href="#">
          <span className="brand-icon">
            <CloudSun size={18} />
          </span>
          Weather<span>Wise</span>
        </a>

        <span>Make room for the outdoors.</span>

        <span>
          Data refreshed at{" "}
          {forecast
            ? new Date(
                forecast.updated
              ).toLocaleTimeString([], {
                hour: "2-digit",
                minute: "2-digit",
              })
            : "—"}
        </span>
      </footer>
    </div>
  );
}
