import { useMemo } from "react";
import type { City } from "../types";

interface Props {
  cities: City[];
  city: City;
  query: string;
  onQueryChange: (value: string) => void;
  onCityChange: (city: City) => void;
}

export default function LocationSelector({
  cities, city, query, onQueryChange, onCityChange,
}: Props) {
  const filtered = useMemo(() => {
    const normalized = query.trim().toLocaleLowerCase();
    return cities.filter((item) => item.name.toLocaleLowerCase().includes(normalized));
  }, [cities, query]);

  return (
    <div className="control-field">
      <label htmlFor="location-search">Location</label>
      <input
        id="location-search"
        type="search"
        value={query}
        onChange={(event) => onQueryChange(event.target.value)}
        placeholder="Search cities..."
        autoComplete="off"
        aria-describedby="location-results"
      />
      <label className="visually-hidden" htmlFor="location-select">Choose location</label>
      <select
        id="location-select"
        value={filtered.some((item) => item.name === city.name) ? city.name : ""}
        onChange={(event) => {
          const selected = cities.find((item) => item.name === event.target.value);
          if (selected) {
            onCityChange(selected);
            onQueryChange("");
          }
        }}
      >
        <option value="" disabled>
          {filtered.length ? "Choose a location" : "No matching locations"}
        </option>
        {filtered.map((item) => <option key={item.name} value={item.name}>{item.name}</option>)}
      </select>
      <p id="location-results" className="field-hint" aria-live="polite">
        {query ? `${filtered.length} matching location${filtered.length === 1 ? "" : "s"}` : "Search or choose a city"}
      </p>
    </div>
  );
}
