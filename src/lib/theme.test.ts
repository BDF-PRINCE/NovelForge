import { afterEach, describe, expect, it } from "vitest";
import { applyAccent, onAccentFor, savedAccent, savedScale } from "./theme";

describe("accent", () => {
  afterEach(() => {
    window.localStorage.clear();
    applyAccent(null);
  });

  it("picks legible text for light and dark accents", () => {
    expect(onAccentFor("#FFB900")).toBe("#111111");
    expect(onAccentFor("#1ABC9C")).toBe("#111111");
    expect(onAccentFor("#0063B1")).toBe("#ffffff");
    expect(onAccentFor("#282A2E")).toBe("#ffffff");
  });

  it("overrides the accent tokens and restores the theme's own", () => {
    const style = document.documentElement.style;
    applyAccent("#0063B1");
    expect(style.getPropertyValue("--accent")).toBe("#0063B1");
    expect(style.getPropertyValue("--on-accent")).toBe("#ffffff");
    applyAccent(null);
    expect(style.getPropertyValue("--accent")).toBe("");
  });

  it("ignores malformed saved values", () => {
    window.localStorage.setItem("novelforge.accent", "red; background:url(x)");
    expect(savedAccent()).toBeNull();
    window.localStorage.setItem("novelforge.accent", "#0063b1");
    expect(savedAccent()).toBe("#0063B1");
    window.localStorage.setItem("novelforge.uiScale", "400");
    expect(savedScale()).toBe("100");
  });
});
