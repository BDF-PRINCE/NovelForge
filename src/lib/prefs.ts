/** Small UI preferences kept in the webview's localStorage. Storage can be
 * unavailable (private mode, blocked site data), so every access is guarded
 * and falls back to the default. */
export function readPref<T extends string>(key: string, fallback: T, allowed?: readonly T[]): T {
  try {
    const value = window.localStorage.getItem(`novelforge.${key}`);
    if (value === null) return fallback;
    if (allowed && !allowed.includes(value as T)) return fallback;
    return value as T;
  } catch {
    return fallback;
  }
}

export function writePref(key: string, value: string): void {
  try {
    window.localStorage.setItem(`novelforge.${key}`, value);
  } catch {
    // Not persisted; the choice still applies for this session.
  }
}
