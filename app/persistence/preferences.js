/**
 * Preferences live in localStorage because they are small and synchronous.
 * If localStorage is unavailable, an in-memory copy keeps the app usable.
 */

const KEY = "cssls.prefs.v1";

export const DEFAULT_PREFS = Object.freeze({
  lang: "es",
  theme: "system",
  editorTheme: "dark",
  sidebar: "expanded",
  viewport: "fit",
  viewportCustom: { width: 1024, height: 768 },
  panelSplit: 55,
});

const VALID = {
  lang: new Set(["es", "en"]),
  theme: new Set(["light", "dark", "system"]),
  editorTheme: new Set(["dark", "light"]),
  sidebar: new Set(["expanded", "collapsed"]),
  viewport: new Set(["fit", "desktop", "tablet", "mobile", "custom"]),
};

let memory = { ...DEFAULT_PREFS };
let available = true;

export function loadPreferences() {
  try {
    const raw = localStorage.getItem(KEY);
    if (!raw) {
      memory = { ...DEFAULT_PREFS };
      return { ...memory };
    }
    const parsed = JSON.parse(raw);
    memory = sanitizePreferences(parsed);
    return { ...memory };
  } catch {
    available = false;
    memory = { ...DEFAULT_PREFS };
    return { ...memory };
  }
}

export function getPreferences() {
  return { ...memory };
}

export function updatePreferences(patch) {
  return replacePreferences({ ...memory, ...patch });
}

export function replacePreferences(value) {
  memory = sanitizePreferences(value);
  let ok = true;
  try {
    localStorage.setItem(KEY, JSON.stringify(memory));
    available = true;
  } catch {
    available = false;
    ok = false;
  }
  window.dispatchEvent(
    new CustomEvent("cssls:prefschange", { detail: { prefs: { ...memory }, saved: ok } })
  );
  return ok;
}

export function resetPreferences() {
  memory = { ...DEFAULT_PREFS };
  let ok = true;
  try {
    localStorage.removeItem(KEY);
  } catch {
    available = false;
    ok = false;
  }
  return ok;
}

export function isStorageAvailable() {
  return available;
}

export function sanitizePreferences(value) {
  const next = { ...DEFAULT_PREFS };
  if (!value || typeof value !== "object") return next;

  for (const key of Object.keys(DEFAULT_PREFS)) {
    if (VALID[key]?.has(value[key])) next[key] = value[key];
  }

  const split = Number(value.panelSplit);
  if (Number.isFinite(split)) {
    next.panelSplit = Math.min(75, Math.max(35, Math.round(split)));
  }

  if (value.viewportCustom && typeof value.viewportCustom === "object") {
    const width = Number(value.viewportCustom.width);
    const height = Number(value.viewportCustom.height);
    next.viewportCustom = {
      width: Number.isFinite(width) ? Math.min(1920, Math.max(240, Math.round(width))) : 1024,
      height: Number.isFinite(height) ? Math.min(1400, Math.max(320, Math.round(height))) : 768,
    };
  }

  return next;
}
