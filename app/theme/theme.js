import { getPreferences, updatePreferences } from "../persistence/preferences.js";

let mediaQuery = null;
let listening = false;

export function initTheme() {
  const prefs = getPreferences();
  applyTheme(prefs.theme);
  applyEditorTheme(prefs.editorTheme);
  watchSystem();
}

export function getThemePreference() {
  return getPreferences().theme;
}

export function getResolvedTheme() {
  return document.documentElement.dataset.theme === "dark" ? "dark" : "light";
}

export function applyTheme(preference) {
  const resolved =
    preference === "system"
      ? window.matchMedia("(prefers-color-scheme: dark)").matches
        ? "dark"
        : "light"
      : preference === "dark"
        ? "dark"
        : "light";

  document.documentElement.dataset.theme = resolved;
  document.documentElement.style.colorScheme = resolved;
  window.dispatchEvent(
    new CustomEvent("cssls:themeapplied", { detail: { preference, resolved } })
  );
  return resolved;
}

export function setTheme(preference) {
  if (!["light", "dark", "system"].includes(preference)) return;
  updatePreferences({ theme: preference });
  applyTheme(preference);
}

export function toggleTheme() {
  const current = getResolvedTheme();
  setTheme(current === "dark" ? "light" : "dark");
}

export function cycleTheme() {
  const order = ["light", "dark", "system"];
  const index = order.indexOf(getThemePreference());
  setTheme(order[(index + 1) % order.length]);
}

export function applyEditorTheme(theme) {
  document.documentElement.dataset.editorTheme = theme === "light" ? "light" : "dark";
}

export function setEditorTheme(theme) {
  updatePreferences({ editorTheme: theme });
  applyEditorTheme(theme);
}

function watchSystem() {
  if (listening) return;
  mediaQuery = window.matchMedia("(prefers-color-scheme: dark)");
  const onChange = () => {
    if (getThemePreference() === "system") applyTheme("system");
  };
  if (typeof mediaQuery.addEventListener === "function") {
    mediaQuery.addEventListener("change", onChange);
  } else if (typeof mediaQuery.addListener === "function") {
    mediaQuery.addListener(onChange);
  }
  listening = true;
}
