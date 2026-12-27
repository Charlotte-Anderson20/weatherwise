
 // @vitest-environment jsdom

import { describe, it, expect, vi } from "vitest";
import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

import App from "../App";

vi.mock("../api", () => ({
  getForecast: vi.fn(async () => ({
    hourly: {
      time: Array.from(
        { length: 72 },
        (_, i) => new Date(Date.now() + i * 3600000).toISOString()
      ),
      temperature_2m: Array(72).fill(28),
      precipitation_probability: Array(72).fill(10),
      wind_speed_10m: Array(72).fill(8),
      relative_humidity_2m: Array(72).fill(60),
      weather_code: Array(72).fill(1),
    },
    updated: new Date().toISOString(),
  })),
  getNasaPower: vi.fn(async () => ({
    T2M: {},
    RH2M: {},
    PRECTOTCORR: {},
    WS10M: {},
  })),
}));

describe("WeatherWise interactive controls", () => {
  it("filters location options when searching", async () => {
    const user = userEvent.setup();

    render(<App />);

    const search = screen.getByRole("searchbox", {
      name: /search locations/i,
    });

    await user.type(search, "Tokyo");

    const locationSelect = screen.getByRole("combobox", {
      name: /choose location/i,
    }) as HTMLSelectElement;

    expect(locationSelect.options).toHaveLength(2);
    expect(locationSelect.options[1].textContent).toBe("Tokyo, Japan");
  });

  it("allows selecting a filtered city", async () => {
    const user = userEvent.setup();

    render(<App />);

    await user.type(
      screen.getByRole("searchbox", { name: /search locations/i }),
      "Tokyo"
    );

    await user.selectOptions(
      screen.getByRole("combobox", { name: /choose location/i }),
      "Tokyo, Japan"
    );

    expect(
      screen.getByRole("searchbox", { name: /search locations/i })
    ).toHaveValue("");
  });

  it("allows changing activity using keyboard-accessible buttons", async () => {
    const user = userEvent.setup();

    render(<App />);

    const cycling = screen.getByRole("button", { name: /cycling/i });

    cycling.focus();

    expect(cycling).toHaveFocus();

    await user.click(cycling);

    expect(cycling).toHaveClass("selected");
  });

  it("provides an accessible refresh button", async () => {
    render(<App />);

    const refresh = screen.getByRole("button", {
      name: /refresh data/i,
    });

    expect(refresh).toBeInTheDocument();

    await waitFor(() => {
      expect(refresh).toBeEnabled();
    });
  });
});
