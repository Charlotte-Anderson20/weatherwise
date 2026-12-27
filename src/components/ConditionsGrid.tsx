import type { Condition } from "../types";
import ConditionCard from "./ConditionCard";

export default function ConditionsGrid({ conditions }: { conditions: Condition[] }) {
  return (
    <section aria-labelledby="conditions-heading" className="conditions-section">
      <div className="section-heading">
        <div>
          <p className="eyebrow">Right now</p>
          <h2 id="conditions-heading">Weather conditions</h2>
        </div>
      </div>
      <div className="conditions-grid">
        {conditions.map((condition) => <ConditionCard key={condition.id} condition={condition} />)}
      </div>
    </section>
  );
}
