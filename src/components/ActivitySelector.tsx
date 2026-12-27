import type { ActivityId } from "../types";

const activities: { id: ActivityId; label: string; description: string }[] = [
  { id: "hiking", label: "Hiking", description: "Trails and walks" },
  { id: "cycling", label: "Cycling", description: "Road and trail rides" },
  { id: "running", label: "Running", description: "Outdoor runs" },
  { id: "picnic", label: "Picnic", description: "Relaxed outdoor time" },
  { id: "beach", label: "Beach", description: "Coastal activities" },
  { id: "camping", label: "Camping", description: "Overnight outdoors" },
];

interface Props {
  value: ActivityId;
  onChange: (activity: ActivityId) => void;
}

export default function ActivitySelector({ value, onChange }: Props) {
  return (
    <fieldset className="activity-field">
      <legend>Choose an activity</legend>
      <div className="activity-options">
        {activities.map((activity) => (
          <button
            type="button"
            key={activity.id}
            className={`activity-option${value === activity.id ? " selected" : ""}`}
            aria-pressed={value === activity.id}
            onClick={() => onChange(activity.id)}
            title={activity.description}
          >
            {activity.label}
          </button>
        ))}
      </div>
    </fieldset>
  );
}
