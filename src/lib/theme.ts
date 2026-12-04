import { useSyncExternalStore } from "react";
import { readPref, writePref } from "@/lib/prefs";
import { isTauriRuntime } from "@/lib/tauri";

/** Scholium's palettes; `swatch` is the colour shown in pickers. The CSS for
 * each lives in themes.css under the same `data-theme` value. */
export const THEMES = [
  { value: "light", label: "Light", swatch: "#ffffff" },
  { value: "dark", label: "Dark", swatch: "#2d2d2d" },
  { value: "sepia", label: "Sepia", swatch: "#eae0d5" },
  { value: "dracula", label: "Dracula", swatch: "#ff79c6" },
  { value: "catppuccin", label: "Catppuccin", swatch: "#f5c2e7" },
  { value: "nord", label: "Nord", swatch: "#88c0d0" },
  { value: "gruvbox", label: "Gruvbox", swatch: "#fabd2f" },
  { value: "everforest", label: "Everforest", swatch: "#a7c080" },
  { value: "solarized", label: "Solarized", swatch: "#268bd2" },
  { value: "tokyo-night", label: "Tokyo Night", swatch: "#9d7cd8" },
  { value: "rose-pine", label: "Rose Pine", swatch: "#ebbcba" },
  { value: "one-dark", label: "One Dark", swatch: "#61afef" },
  { value: "monokai", label: "Monokai", swatch: "#a6e22e" },
] as const;

export type ThemeId = (typeof THEMES)[number]["value"];

const DEFAULT_THEME: ThemeId = "dark";
const IDS: readonly ThemeId[] = THEMES.map((theme) => theme.value);
const listeners = new Set<() => void>();

/** The theme saved on this device, or the default. */
export function savedTheme(): ThemeId {
  return readPref("theme", DEFAULT_THEME, IDS);
}

function currentTheme(): ThemeId {
  const value = document.documentElement.dataset.theme as ThemeId | undefined;
  return value && IDS.includes(value) ? value : DEFAULT_THEME;
}

/** Apply without saving: used once at startup. */
export function applyTheme(theme: ThemeId): void {
  document.documentElement.dataset.theme = theme;
  listeners.forEach((listener) => listener());
}

/** Apply and remember. Cross-fades when the engine supports View Transitions
 * and the user has not asked for reduced motion. */
function setTheme(theme: ThemeId): void {
  writePref("theme", theme);
  const animate =
    typeof document.startViewTransition === "function" &&
    window.matchMedia("(prefers-reduced-motion: no-preference)").matches;
  if (animate) document.startViewTransition(() => applyTheme(theme));
  else applyTheme(theme);
}

/** Scholium's Windows-style accent palette. */
export const ACCENTS = [
  ["#FFB900", "Yellow Gold"], ["#FF8C00", "Bright Orange"], ["#F7630C", "Deep Orange"],
  ["#CA5010", "Rust Red"], ["#DA3B01", "Crimson Red"], ["#EF6950", "Rose"],
  ["#D13438", "Dark Terracotta"], ["#FF4343", "Coral Pink"], ["#E74856", "Hot Pink"],
  ["#E81123", "Red"], ["#EA005E", "Deep Crimson"], ["#C30052", "Magenta"],
  ["#E3008C", "Fuchsia"], ["#BF0077", "Orchid Pink"], ["#C239B3", "Medium Purple"],
  ["#9A0089", "Plum"], ["#0078D7", "Bright Blue"], ["#0063B1", "Classic Navy Blue"],
  ["#8E8CD8", "Periwinkle"], ["#6B69D6", "Lavender Blue"], ["#4747C4", "Slate Blue"],
  ["#8764B8", "Deep Purple"], ["#744DA9", "Amethyst Purple"], ["#B146C2", "Vibrant Violet"],
  ["#00B7C3", "Teal Blue"], ["#007897", "Steel Blue"], ["#00B294", "Turquoise"],
  ["#008272", "Dark Cyan"], ["#018574", "Deep Teal"], ["#00CC6A", "Sea Green"],
  ["#107C41", "Emerald Green"], ["#008A00", "Dark Green"], ["#7A7574", "Charcoal Gray"],
  ["#5D5A58", "Olive Gray"], ["#68768A", "Blue Gray"], ["#515C6B", "Slate Gray"],
  ["#498205", "Sage Green"], ["#10893E", "Camouflage Green"], ["#486810", "Olive Green"],
  ["#244A1B", "Forest Green"], ["#4A5459", "Ash Gray"], ["#404B4F", "Cool Gray"],
  ["#4C4A48", "Muted Lavender Gray"], ["#434343", "Dark Slate"], ["#282A2E", "Khaki Gray"],
  ["#3D3C3A", "Muddy Brown"], ["#6F563B", "Bronze"], ["#4E3E2F", "Taupe"],
] as const;

const HEX = /^#[0-9a-f]{6}$/i;
const ACCENT_VARS = ["--accent", "--accent-hover", "--sidebar-active-icon", "--on-accent"];

/** Text colour that stays legible on a solid accent fill (WCAG luminance). */
export function onAccentFor(hex: string): string {
  const channel = (offset: number) => {
    const value = parseInt(hex.slice(offset, offset + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  };
  const luminance = 0.2126 * channel(1) + 0.7152 * channel(3) + 0.0722 * channel(5);
  return luminance > 0.3 ? "#111111" : "#ffffff";
}

/** A custom accent saved on this device, or null for the theme's own. */
export function savedAccent(): string | null {
  const value = readPref("accent", "");
  return HEX.test(value) ? value.toUpperCase() : null;
}

function currentAccent(): string | null {
  const value = document.documentElement.style.getPropertyValue("--accent").trim();
  return HEX.test(value) ? value.toUpperCase() : null;
}

/** Override the palette accent for every theme, or restore it with null. */
export function applyAccent(color: string | null): void {
  const style = document.documentElement.style;
  if (color && HEX.test(color)) {
    const values = [color, color, color, onAccentFor(color)];
    ACCENT_VARS.forEach((name, index) => style.setProperty(name, values[index]));
  } else {
    ACCENT_VARS.forEach((name) => style.removeProperty(name));
  }
  listeners.forEach((listener) => listener());
}

function setAccent(color: string | null): void {
  writePref("accent", color ?? "");
  applyAccent(color);
}

export function useAccent(): [string | null, (color: string | null) => void] {
  const accent = useSyncExternalStore(subscribe, currentAccent, () => null);
  return [accent, setAccent];
}

export const UI_SCALES = ["90", "100", "110", "125", "150"] as const;
export type UiScale = (typeof UI_SCALES)[number];

export function savedScale(): UiScale {
  return readPref("uiScale", "100", UI_SCALES);
}

/** Native webview zoom, so `vh`-based layouts scale correctly. Outside the
 * desktop runtime this is a no-op. */
export async function applyScale(scale: UiScale): Promise<void> {
  if (!isTauriRuntime()) return;
  try {
    const { getCurrentWebview } = await import("@tauri-apps/api/webview");
    await getCurrentWebview().setZoom(Number(scale) / 100);
  } catch (error) {
    // Cosmetic only: the app stays usable at 100%.
    console.warn("UI scale could not be applied", error);
  }
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

export function useTheme(): [ThemeId, (theme: ThemeId) => void] {
  const theme = useSyncExternalStore(subscribe, currentTheme, () => DEFAULT_THEME);
  return [theme, setTheme];
}
