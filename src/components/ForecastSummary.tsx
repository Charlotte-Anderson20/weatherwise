import type { ActivityId, ForecastResponse } from "../types";
import { describeWeatherCode, getWeatherPoints, formatValue } from "../utils/weatherFallbacks";

const activityNames: Record<ActivityId, string> = {
  hiking: "Hiking", cycling: "Cycling", running: "Running",
  picnic: "Picnic", beach: "Beach day", camping: "Camping",
};

export default function ForecastSummary({
  forecast, activity, cityName,
}: {
  forecast: ForecastResponse | null;
  activity: ActivityId;
  cityName: string;
}) {
  const current = getWeatherPoints(forecast)[0];
  const code = describeWeatherCode(current?.weatherCode ?? null);

  let score = 0;
  let scoreCount = 0;
  if (current?.precipitation !== null && current?.precipitation !== undefined) {
    score += current.precipitation <= 20 ? 40 : current.precipitation <= 50 ? 25 : 5;
    scoreCount++;
  }
  if (current?.wind !== null && current?.wind !== undefined) {
    score += current.wind <= 20 ? 30 : current.wind <= 35 ? 18 : 5;
    scoreCount++;
  }
  if (current?.temperature !== null && current?.temperature !== undefined) {
    score += current.temperature >= 16 && current.temperature <= 30 ? 30 : 15;
    scoreCount++;
  }
  const rating = scoreCount ? Math.round(score * (3 / scoreCount)) : null;
  const message = rating === null ? "Not enough weather data to assess conditions." :
    rating >= 80 ? "Looks promising for getting outside." :
    rating >= 55 ? "Conditions are mixed. Plan with flexibility." :
    "Consider an indoor alternative or extra precautions.";

  return (
    <section className="summary-card" aria-labelledby="summary-title">
      <div>
        <p className="eyebrow">Your outdoor outlook</p>
        <h2 id="summary-title">{activityNames[activity]} in {cityName}</h2>
        <p className="summary-condition">{code}</p>
        <p className="summary-message">{message}</p>
      </div>
      <div className="score-block" aria-label={rating === null ? "Suitability score unavailable" : `Estimated suitability score ${rating} out of 100`}>
        <span className="score-number">{rating === null ? "—" : rating}</span>
        <span className="score-caption">out of 100</span>
      </div>
      <p className="summary-meta">
        Temperature {formatValue(current?.temperature, "°C")} · Rain {formatValue(current?.precipitation, "%")}
      </p>
    </section>
  );
}
