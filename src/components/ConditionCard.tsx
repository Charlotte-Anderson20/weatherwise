import type { Condition } from "../types";

interface Props {
  condition: Condition;
}

export default function ConditionCard({ condition }: Props) {
  const icon = {
    temperature: "°",
    rain: "☂",
    wind: "↗",
    humidity: "%",
  }[condition.icon];

  return (
    <article className={`condition-card status-${condition.status}`}>
      <div className="condition-topline">
        <span className="condition-icon" aria-hidden="true">{icon}</span>
        <span className="condition-label">{condition.label}</span>
      </div>
      <p className="condition-value">{condition.value}</p>
      <p className="condition-detail">{condition.detail}</p>
      <span className="visually-hidden">Status: {condition.status}</span>
    </article>
  );
}
