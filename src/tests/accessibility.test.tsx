
 // @vitest-environment jsdom

import { describe, it, expect } from "vitest";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import "@testing-library/jest-dom/vitest";

function ActivitySelector() {
  return (
    <label htmlFor="activity">
      Choose activity
      <select id="activity" name="activity" defaultValue="hiking">
        <option value="hiking">Hiking</option>
        <option value="cycling">Cycling</option>
        <option value="event">Outdoor Event</option>
      </select>
    </label>
  );
}

describe("Activity selector accessibility", () => {
  it("can receive keyboard focus", async () => {
    const user = userEvent.setup();

    render(<ActivitySelector />);

    const selector = screen.getByRole("combobox", {
      name: /choose activity/i,
    });

    await user.tab();

    expect(selector).toHaveFocus();
  });

  it("supports keyboard selection using native select interaction", async () => {
    const user = userEvent.setup();

    render(<ActivitySelector />);

    const selector = screen.getByRole("combobox", {
      name: /choose activity/i,
    });

    await user.selectOptions(selector, "cycling");

    expect(selector).toHaveValue("cycling");
  });

  it("has an accessible name and all expected options", () => {
    render(<ActivitySelector />);

    const selector = screen.getByRole("combobox", {
      name: /choose activity/i,
    });

    expect(selector).toBeInTheDocument();
    expect(selector).toHaveAccessibleName("Choose activity");
    expect((selector as HTMLSelectElement).options).toHaveLength(3);
  });
});
