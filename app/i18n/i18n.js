import es from "./es.js";
import en from "./en.js";

const DICTIONARIES = { es, en };
const SUPPORTED = new Set(Object.keys(DICTIONARIES));

let current = "es";

export function initI18n(language) {
  current = SUPPORTED.has(language) ? language : "es";
  document.documentElement.lang = current;
  return current;
}

export function getLang() {
  return current;
}

export function setLang(language) {
  if (!SUPPORTED.has(language) || language === current) return current;
  current = language;
  document.documentElement.lang = current;
  window.dispatchEvent(new CustomEvent("cssls:langchange", { detail: { lang: current } }));
  return current;
}

export function t(key, params = {}) {
  const template =
    DICTIONARIES[current]?.[key] ?? DICTIONARIES.es[key] ?? key;
  return interpolate(template, params);
}

export function pick(value) {
  if (value === null || value === undefined) return "";
  if (typeof value === "string") return value;
  return value[current] ?? value.es ?? value.en ?? "";
}

export function pickList(value) {
  if (!value) return [];
  if (Array.isArray(value)) return value;
  const list = value[current] ?? value.es ?? value.en ?? [];
  return Array.isArray(list) ? list : [list];
}

export function locale() {
  return current === "es" ? "es-ES" : "en-US";
}

export function formatDate(ts) {
  if (!ts) return "";
  try {
    return new Intl.DateTimeFormat(locale(), { dateStyle: "medium" }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleDateString();
  }
}

export function formatTime(ts) {
  if (!ts) return "";
  try {
    return new Intl.DateTimeFormat(locale(), {
      hour: "2-digit",
      minute: "2-digit",
    }).format(new Date(ts));
  } catch {
    return new Date(ts).toLocaleTimeString();
  }
}

export function formatRelative(ts) {
  if (!ts) return "";
  const diff = ts - Date.now();
  const formatter = new Intl.RelativeTimeFormat(locale(), { numeric: "auto" });
  const minutes = Math.round(diff / 60000);

  if (Math.abs(minutes) < 60) return formatter.format(minutes, "minute");
  const hours = Math.round(minutes / 60);
  if (Math.abs(hours) < 24) return formatter.format(hours, "hour");
  const days = Math.round(hours / 24);
  if (Math.abs(days) < 30) return formatter.format(days, "day");
  return formatDate(ts);
}

export function formatDuration(milliseconds) {
  const totalSeconds = Math.max(0, Math.floor(Number(milliseconds) / 1000));
  const hours = Math.floor(totalSeconds / 3600);
  const minutes = Math.floor((totalSeconds % 3600) / 60);
  const seconds = totalSeconds % 60;
  const spanish = current === "es";

  if (hours > 0) {
    return spanish ? `${hours} h ${minutes} min` : `${hours} h ${minutes} min`;
  }
  if (minutes > 0) {
    return spanish ? `${minutes} min ${seconds} s` : `${minutes} min ${seconds} s`;
  }
  return spanish ? `${seconds} s` : `${seconds} s`;
}

function interpolate(template, params) {
  return String(template).replace(/\{(\w+)\}/g, (match, key) =>
    Object.prototype.hasOwnProperty.call(params, key) ? String(params[key]) : match
  );
}

export { DICTIONARIES };
