/**
 * Hash router. Hash routing keeps deep links working with the static local
 * server, with no rewrite rules.
 */

const ROUTES = [
  { name: "dashboard", pattern: /^\/$/, params: [] },
  { name: "course", pattern: /^\/course\/?$/, params: [] },
  { name: "module", pattern: /^\/course\/([A-Za-z0-9_-]+)\/?$/, params: ["moduleId"] },
  { name: "lesson", pattern: /^\/lesson\/([A-Za-z0-9_-]+)\/?$/, params: ["lessonId"] },
  { name: "exercises", pattern: /^\/exercises\/?$/, params: [] },
  { name: "exercise", pattern: /^\/exercise\/([A-Za-z0-9_-]+)\/?$/, params: ["exerciseId"] },
  { name: "challenges", pattern: /^\/challenges\/?$/, params: [] },
  { name: "challenge", pattern: /^\/challenge\/([A-Za-z0-9_-]+)\/?$/, params: ["challengeId"] },
  { name: "search", pattern: /^\/search\/?$/, params: [] },
  { name: "reference", pattern: /^\/reference\/?$/, params: [] },
  { name: "referenceEntry", pattern: /^\/reference\/([A-Za-z0-9_-]+)\/?$/, params: ["referenceId"] },
  { name: "progress", pattern: /^\/progress\/?$/, params: [] },
  { name: "settings", pattern: /^\/settings\/?$/, params: [] },
];

export function parseRoute(hash = window.location.hash) {
  let raw = String(hash ?? "").replace(/^#/, "");
  if (!raw) raw = "/";
  if (!raw.startsWith("/")) raw = `/${raw}`;

  const queryIndex = raw.indexOf("?");
  const path = queryIndex === -1 ? raw : raw.slice(0, queryIndex);
  const queryString = queryIndex === -1 ? "" : raw.slice(queryIndex + 1);
  const query = {};
  const search = new URLSearchParams(queryString);
  for (const [key, value] of search.entries()) query[key] = value;

  for (const route of ROUTES) {
    const match = path.match(route.pattern);
    if (!match) continue;
    const params = {};
    route.params.forEach((name, index) => {
      params[name] = decodeURIComponent(match[index + 1] ?? "");
    });
    return {
      name: route.name,
      params,
      query,
      path,
      hash: `#${raw}`,
    };
  }

  return {
    name: "notfound",
    params: { path },
    query,
    path,
    hash: `#${raw}`,
  };
}

export function navigate(path) {
  const next = path.startsWith("#") ? path : `#${path}`;
  if (window.location.hash === next) {
    window.dispatchEvent(new HashChangeEvent("hashchange"));
  } else {
    window.location.hash = next;
  }
}

export function startRouter(onRoute) {
  const handler = () => onRoute(parseRoute());
  window.addEventListener("hashchange", handler);
  return () => window.removeEventListener("hashchange", handler);
}
