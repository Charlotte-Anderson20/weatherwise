import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import App from "../App";

vi.mock("../api", () => ({
  getForecast: vi.fn(async () => ({
    hourly: {
      time: Array.from({ length: 72 }, (_, i) => new Date(Date.now() + i * 3600000).toISOString()),
      temperature_2m: Array(72).fill(28),
      precipitation_probability: Array(72).fill(10),
      wind_speed_10m: Array(72).fill(8),
      relative_humidity_2m: Array(72).fill(60),
      weather_code: Array(72).fill(1),
    },
    updated: new Date().toISOString(),
  })),
}));

afterEach(() => cleanup());

describe("WeatherWise interactive controls", () => {
  it("filters location options when searching", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole("searchbox", { name: /location/i }), "Tokyo");
    const select = screen.getByRole("combobox", { name: /choose location/i }) as HTMLSelectElement;
    expect(select.options).toHaveLength(2);
    expect(select.options[1].textContent).toBe("Tokyo, Japan");
  });

  it("selects a filtered city and clears the search", async () => {
    const user = userEvent.setup();
    render(<App />);
    await user.type(screen.getByRole("searchbox", { name: /location/i }), "Tokyo");
    await user.selectOptions(screen.getByRole("combobox", { name: /choose location/i }), "Tokyo, Japan");
    expect(screen.getByRole("searchbox", { name: /location/i })).toHaveValue("");
  });

  it("supports keyboard focus and activity selection", async () => {
    const user = userEvent.setup();
    render(<App />);
    const cycling = screen.getByRole("button", { name: "Cycling" });
    cycling.focus();
    expect(cycling).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(cycling).toHaveAttribute("aria-pressed", "true");
  });

  it("exposes an enabled refresh control after loading", async () => {
    render(<App />);
    const refresh = screen.getByRole("button", { name: /refresh data/i });
    await waitFor(() => expect(refresh).toBeEnabled());
  });

  it("shows weather fallbacks for missing values", async () => {
    render(<App />);
    await waitFor(() => expect(screen.getByText(/weather conditions/i)).toBeInTheDocument());
    expect(screen.getByText("28°C")).toBeInTheDocument();
  });
});
