import { afterEach, describe, expect, it } from "vitest";
import { readPref, writePref } from "./prefs";

describe("prefs", () => {
  afterEach(() => window.localStorage.clear());

  it("round-trips a value under the novelforge prefix", () => {
    writePref("sidebar", "collapsed");
    expect(window.localStorage.getItem("novelforge.sidebar")).toBe("collapsed");
    expect(readPref("sidebar", "expanded")).toBe("collapsed");
  });

  it("falls back when nothing is stored or the value is not allowed", () => {
    expect(readPref("theme", "dark")).toBe("dark");
    window.localStorage.setItem("novelforge.theme", "neon");
    expect(readPref("theme", "dark", ["dark", "light"])).toBe("dark");
  });
});
