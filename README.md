# WeatherWise — Data-Driven Outdoor Activity Planning

WeatherWise is a responsive, interactive outdoor planning dashboard that combines hourly weather forecasts and NASA Earth-observation climate data to help people choose more suitable windows for hiking, cycling and outdoor events.

## Features

- **Live forecast:** Open-Meteo public forecast API provides hourly temperature, precipitation probability, wind speed, relative humidity and weather codes.
- **NASA open dataset:** NASA POWER daily point API retrieves recent daily temperature, humidity, precipitation and wind parameters. The interface identifies this as climate context, not as a replacement for a live forecast.
- **Activity modes:** Hiking, cycling and outdoor events use slightly different comfort thresholds.
- **Explainable suitability score:** A transparent rule-based score starts at 100 and applies penalties for uncomfortable temperatures, rain, wind and high humidity. The UI explains the factors and shows the score for the next 24 hours.
- **Recommendations:** Best scoring hourly windows are ranked and show their conditions.
- **Hourly visualization:** Interactive Recharts temperature chart and current-condition summary.
- **Freshness & uncertainty:** Displays the retrieval time and warns that forecast confidence decreases farther into the future. NASA data is marked daily/historical.
- **Graceful failures:** Weather failure shows an error and retry control instead of fake current data; NASA failure is independent and doesn't disable live weather.
- **Responsive UX:** Light palette, animated transitions, Lucide icons, keyboard focus styling, reduced-motion support and layouts for phone/tablet/desktop.
- **Safety distinction:** Recommendations are clearly labeled as planning guidance, not official alerts. Users are directed to local authorities for warnings.

## Tech stack

- React + TypeScript + Vite
- Framer Motion
- Recharts
- Lucide React
- Vitest
- Python 3 / FastAPI starter backend (optional proxy/cache layer)

## Run frontend

Requirements: Node.js 20+ and npm.

```bash
npm install
npm run dev
```

Open the Vite URL printed in the terminal.

## Build, test and preview

```bash
npm run test
npm run test:run
npm run build
npm run preview
```

## Optional Python API service

The browser currently calls Open-Meteo and NASA POWER public APIs directly, so the project works without a backend. An optional FastAPI service is included for future server-side caching, rate limiting, secrets-free provider normalization and deployment as a separate API.

```bash
cd backend
python -m venv .venv
# Windows PowerShell:
.venv\Scripts\Activate.ps1
# macOS/Linux:
# source .venv/bin/activate
pip install -r requirements.txt
uvicorn main:app --reload --port 8000
```

Check `http://localhost:8000/health`. API docs are at `/docs`.

## Scoring algorithm

`src/scoring.ts` contains `suitabilityScore()` and is unit-tested. The algorithm:

1. Starts at 100.
2. Penalizes temperatures below/above activity-specific comfort bands.
3. Subtracts up to 45 points based on precipitation probability (the app scales the forecast probability before scoring).
4. Penalizes wind above the activity threshold.
5. Penalizes humidity above the activity threshold.
6. Clamps the final score to 0–100.

Bands and penalty weights are deliberately understandable starter heuristics—not medical advice, a validated safety model or a guarantee of good conditions. Tune them with user research, local climate testing and expert review. Add lightning, UV, air quality, heat index, terrain, daylight and official alert feeds before making more robust safety claims.

## Data providers

- Open-Meteo forecast API: https://open-meteo.com/en/docs
- NASA POWER API: https://power.larc.nasa.gov/docs/
- NASA POWER data portal: https://power.larc.nasa.gov/

Provider availability, latency and geographic coverage can vary. NASA POWER's daily dataset is not an hourly forecast. The current UI reports whether NASA data was retrieved but does not merge it into the live hourly suitability score.

## Project structure

```text
weatherwise/
├── src/
│   ├── App.tsx          # Dashboard and responsive planner UX
│   ├── api.ts           # Open-Meteo and NASA POWER integrations
│   ├── scoring.ts       # Explainable scoring functions
│   ├── scoring.test.ts  # Vitest unit tests
│   ├── main.tsx
│   └── styles.css
├── backend/
│   ├── main.py          # Optional FastAPI provider proxy
│   └── requirements.txt
├── index.html
├── package.json
└── README.md
```

## Future improvements

- Add geolocation with explicit permission and city autocomplete/geocoding.
- Add forecast uncertainty bands, confidence calibration and provider metadata.
- Add UV, air quality, lightning, wildfire smoke and official severe-weather alert integrations.
- Save locations, compare multiple destinations and allow user-defined activity preferences.
- Cache API responses with expiry and add backend tests/monitoring.
- Add accessibility audits, end-to-end tests and visual regression coverage.
- Add server-side observability and provider circuit breakers.

## Important disclaimer

WeatherWise is an informational activity-planning tool. It is not an official alert service and must not be used as the sole basis for safety decisions. Forecasts can be wrong or change quickly. Check official meteorological agencies, local park advisories and emergency services before outdoor activities.
