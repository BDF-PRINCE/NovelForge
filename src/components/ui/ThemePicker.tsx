import { useEffect, useId, useRef, useState } from "react";
import { Check, ChevronDown } from "lucide-react";
import {
  ACCENTS,
  THEMES,
  UI_SCALES,
  applyScale,
  savedScale,
  useAccent,
  useTheme,
  type ThemeId,
  type UiScale,
} from "@/lib/theme";
import { writePref } from "@/lib/prefs";
import { cn } from "@/lib/utils";

function Swatch({ color }: { color: string }) {
  return <span className="theme-swatch" style={{ background: color }} aria-hidden="true" />;
}

/** Scholium's header theme dropdown: swatch trigger, listbox menu, full
 * keyboard support (arrows, Home/End, Enter/Space, Escape). */
export function ThemeDropdown() {
  const [theme, setTheme] = useTheme();
  const [open, setOpen] = useState(false);
  const [focus, setFocus] = useState(0);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const listId = useId();
  const selected = THEMES.find((item) => item.value === theme) ?? THEMES[1];

  useEffect(() => {
    if (!open) return;
    const close = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", close);
    return () => document.removeEventListener("pointerdown", close);
  }, [open]);

  const openMenu = () => {
    setFocus(Math.max(0, THEMES.findIndex((item) => item.value === theme)));
    setOpen(true);
  };

  const choose = (value: ThemeId) => {
    setTheme(value);
    setOpen(false);
    trigger.current?.focus();
  };

  const onKeyDown = (event: React.KeyboardEvent) => {
    if (!open) {
      if (["ArrowDown", "ArrowUp", "Enter", " "].includes(event.key)) {
        event.preventDefault();
        openMenu();
      }
      return;
    }
    const last = THEMES.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(focus + 1, last),
      ArrowUp: Math.max(focus - 1, 0),
      Home: 0,
      End: last,
    };
    if (event.key in moves) {
      event.preventDefault();
      setFocus(moves[event.key]);
    } else if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      choose(THEMES[focus].value);
    } else if (event.key === "Escape" || event.key === "Tab") {
      setOpen(false);
    }
  };

  return (
    <div ref={root} className="theme-dropdown" onKeyDown={onKeyDown}>
      <button
        ref={trigger}
        type="button"
        className="theme-trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={open ? listId : undefined}
        aria-activedescendant={open ? `${listId}-${focus}` : undefined}
        aria-label={`Theme: ${selected.label}`}
        title="Theme"
        onClick={() => (open ? setOpen(false) : openMenu())}
      >
        <Swatch color={selected.swatch} />
        <span className="truncate">{selected.label}</span>
        <ChevronDown className={cn("theme-arrow", open && "rotate-180")} strokeWidth={2} />
      </button>
      {open && (
        <ul id={listId} role="listbox" aria-label="Theme" className="theme-menu">
          {THEMES.map((item, index) => (
            <li
              key={item.value}
              id={`${listId}-${index}`}
              role="option"
              aria-selected={item.value === theme}
              className={cn(
                "theme-option",
                item.value === theme && "selected",
                index === focus && "focused",
              )}
              onPointerEnter={() => setFocus(index)}
              onClick={() => choose(item.value)}
            >
              <Swatch color={item.swatch} />
              <span className="flex-1">{item.label}</span>
              <Check className="theme-check" strokeWidth={2.2} />
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}

/** Scholium's accent picker: 48 presets, a custom colour, and a reset to
 * the active theme's own accent. */
export function AccentPicker() {
  const [accent, setAccent] = useAccent();
  return (
    <div className="flex flex-col gap-3">
      <div role="radiogroup" aria-label="Accent colour" className="accent-picker">
        {ACCENTS.map(([color, label]) => (
          <button
            key={color}
            type="button"
            role="radio"
            aria-checked={accent === color}
            aria-label={`${label} accent`}
            title={label}
            onClick={() => setAccent(color)}
            className={cn("accent-swatch", accent === color && "active")}
            style={{ background: color }}
          />
        ))}
      </div>
      <div className="flex flex-wrap items-center gap-2">
        <label className="btn-secondary h-8 cursor-pointer">
          <input
            type="color"
            value={(accent ?? "#1abc9c").toLowerCase()}
            onChange={(event) => setAccent(event.target.value.toUpperCase())}
            className="accent-custom-input"
            aria-label="Custom accent colour"
          />
          Custom
        </label>
        <button
          type="button"
          onClick={() => setAccent(null)}
          disabled={accent === null}
          className="btn-secondary h-8"
        >
          Use theme accent
        </button>
      </div>
    </div>
  );
}

export function ScaleSelect() {
  const [scale, setScale] = useState<UiScale>(savedScale);
  return (
    <select
      value={scale}
      aria-label="UI scale"
      onChange={(event) => {
        const next = event.target.value as UiScale;
        setScale(next);
        writePref("uiScale", next);
        void applyScale(next);
      }}
      className="select-control w-[120px]"
    >
      {UI_SCALES.map((value) => (
        <option key={value} value={value}>
          {value}%
        </option>
      ))}
    </select>
  );
}

/** Settings grid: every palette as a clickable preview card. */
export function ThemeGrid() {
  const [theme, setTheme] = useTheme();
  return (
    <div role="radiogroup" aria-label="Theme" className="stagger grid grid-cols-2 gap-2 sm:grid-cols-3 lg:grid-cols-4">
      {THEMES.map((item) => (
        <button
          key={item.value}
          type="button"
          role="radio"
          aria-checked={item.value === theme}
          onClick={() => setTheme(item.value)}
          className={cn("theme-card", item.value === theme && "selected")}
        >
          <span data-theme={item.value} className="theme-card-preview" aria-hidden="true">
            <span className="theme-card-side" />
            <span className="theme-card-body">
              <span className="theme-card-line" />
              <span className="theme-card-line short" />
              <span className="theme-card-accent" />
            </span>
          </span>
          <span className="flex items-center gap-2 px-2.5 py-2 text-[12.5px] font-medium text-parchment-200">
            <Swatch color={item.swatch} />
            {item.label}
          </span>
        </button>
      ))}
    </div>
  );
}
