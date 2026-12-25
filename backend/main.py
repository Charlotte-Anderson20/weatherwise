"""Optional lightweight API proxy for WeatherWise public data providers."""
from datetime import datetime, timedelta
from fastapi import FastAPI, HTTPException, Query
from fastapi.middleware.cors import CORSMiddleware
import httpx

app = FastAPI(title="WeatherWise API", version="1.0.0")
app.add_middleware(CORSMiddleware, allow_origins=["http://localhost:5173"], allow_credentials=False, allow_methods=["GET"], allow_headers=["*"])
TIMEOUT = 12.0

@app.get("/health")
def health():
    return {"status": "ok", "service": "WeatherWise API"}

@app.get("/forecast")
async def forecast(latitude: float = Query(..., ge=-90, le=90), longitude: float = Query(..., ge=-180, le=180)):
    params = {"latitude": latitude, "longitude": longitude, "hourly": "temperature_2m,precipitation_probability,wind_speed_10m,relative_humidity_2m,weather_code", "daily": "sunrise,sunset", "timezone": "auto", "forecast_days": 3}
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        try:
            response = await client.get("https://api.open-meteo.com/v1/forecast", params=params)
            response.raise_for_status()
            return {"provider": "Open-Meteo", "retrieved_at": datetime.utcnow().isoformat() + "Z", "forecast": response.json()}
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail="Weather provider unavailable; try again later.") from exc

@app.get("/nasa-power")
async def nasa_power(latitude: float = Query(..., ge=-90, le=90), longitude: float = Query(..., ge=-180, le=180)):
    end = datetime.utcnow().date() - timedelta(days=1)
    start = end - timedelta(days=6)
    params = {"parameters": "T2M,RH2M,PRECTOTCORR,WS10M", "community": "RE", "longitude": longitude, "latitude": latitude, "start": start.strftime("%Y%m%d"), "end": end.strftime("%Y%m%d"), "format": "JSON"}
    async with httpx.AsyncClient(timeout=TIMEOUT) as client:
        try:
            response = await client.get("https://power.larc.nasa.gov/api/temporal/daily/point", params=params)
            response.raise_for_status()
            payload = response.json()
            return {"provider": "NASA POWER", "retrieved_at": datetime.utcnow().isoformat() + "Z", "daily_parameters": payload.get("properties", {}).get("parameter", {})}
        except httpx.HTTPError as exc:
            raise HTTPException(status_code=502, detail="NASA POWER data unavailable; live weather can still be used.") from exc
