import {
  CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis,
} from "recharts";
import type { WeatherPoint } from "../types";
import { formatHour } from "../utils/weatherFallbacks";

export default function ForecastChart({ points }: { points: WeatherPoint[] }) {
  const data = points.slice(0, 24).filter((point) => point.temperature !== null)
    .map((point) => ({ hour: formatHour(point.time), temperature: point.temperature }));

  return (
    <section className="panel chart-panel" aria-labelledby="forecast-chart-title">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Next 24 hours</p>
          <h2 id="forecast-chart-title">Temperature forecast</h2>
        </div>
      </div>
      {data.length === 0 ? (
        <div className="empty-state" role="status">Temperature forecast is currently unavailable.</div>
      ) : (
        <div className="chart-wrap">
          <ResponsiveContainer width="100%" height="100%" minWidth={0} minHeight={220}>
            <LineChart data={data} margin={{ top: 12, right: 16, left: -16, bottom: 4 }}>
              <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e9e8e2" />
              <XAxis dataKey="hour" tickLine={false} axisLine={false} minTickGap={22} />
              <YAxis unit="°" tickLine={false} axisLine={false} width={42} />
              <Tooltip formatter={(value) => [`${value}°C`, "Temperature"]} />
              <Line type="monotone" dataKey="temperature" stroke="#e76b43" strokeWidth={3} dot={false} activeDot={{ r: 5 }} connectNulls />
            </LineChart>
          </ResponsiveContainer>
        </div>
      )}
    </section>
  );
}
