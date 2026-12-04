import { afterEach, describe, expect, it } from "vitest";
import { fireEvent, render, screen } from "@testing-library/react";
import { ThemeDropdown, ThemeGrid } from "./ThemePicker";
import { applyTheme } from "@/lib/theme";

describe("theme picker", () => {
  afterEach(() => {
    window.localStorage.clear();
    applyTheme("dark");
  });

  it("selects a theme with the keyboard and remembers it", () => {
    applyTheme("dark");
    render(<ThemeDropdown />);
    const trigger = screen.getByRole("button", { name: "Theme: Dark" });

    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    expect(screen.getByRole("listbox")).toBeInTheDocument();
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "Enter" });

    expect(document.documentElement.dataset.theme).toBe("sepia");
    expect(window.localStorage.getItem("novelforge.theme")).toBe("sepia");
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Theme: Sepia" })).toBeInTheDocument();
  });

  it("closes on Escape without changing the theme", () => {
    applyTheme("nord");
    render(<ThemeDropdown />);
    const trigger = screen.getByRole("button", { name: "Theme: Nord" });
    fireEvent.click(trigger);
    fireEvent.keyDown(trigger, { key: "ArrowDown" });
    fireEvent.keyDown(trigger, { key: "Escape" });
    expect(screen.queryByRole("listbox")).not.toBeInTheDocument();
    expect(document.documentElement.dataset.theme).toBe("nord");
  });

  it("keeps the header dropdown and settings grid in sync", () => {
    applyTheme("dark");
    render(
      <>
        <ThemeDropdown />
        <ThemeGrid />
      </>,
    );
    fireEvent.click(screen.getByRole("radio", { name: "Gruvbox" }));
    expect(screen.getByRole("button", { name: "Theme: Gruvbox" })).toBeInTheDocument();
    expect(screen.getByRole("radio", { name: "Gruvbox" })).toHaveAttribute("aria-checked", "true");
  });
});
