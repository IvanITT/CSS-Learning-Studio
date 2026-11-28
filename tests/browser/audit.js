import { remove } from "../../app/persistence/db.js";

const A11Y_ROUTES = [
  { name: "dashboard", path: "#/" },
  { name: "course", path: "#/course" },
  { name: "module", path: "#/course/m13" },
  { name: "lesson", path: "#/lesson/m13-l01" },
  { name: "exercise", path: "#/exercise/ex-m13-l01-01" },
  { name: "challenges", path: "#/challenges" },
  { name: "challenge", path: "#/challenge/ch-01" },
  { name: "reference", path: "#/reference" },
  { name: "reference-entry", path: "#/reference/ref-property-display" },
  { name: "search", path: "#/search?q=grid" },
  { name: "progress", path: "#/progress" },
  { name: "settings", path: "#/settings" },
  { name: "404", path: "#/does-not-exist" },
];

const RESPONSIVE_ROUTES = [
  { name: "dashboard", path: "#/" },
  { name: "lesson", path: "#/lesson/m13-l01" },
  { name: "exercise", path: "#/exercise/ex-m13-l01-01" },
  { name: "search", path: "#/search?q=grid" },
  { name: "settings", path: "#/settings" },
  { name: "reference-entry", path: "#/reference/ref-property-display" },
];
const WIDTHS = [1280, 1024, 768, 560, 390];

window.__auditResults = { done: false, passed: 0, failed: 0, results: [] };
const body = document.getElementById("results");
const summary = document.getElementById("summary");

run().catch((error) => {
  summary.textContent = `Error de auditoría: ${error.message}`;
  summary.className = "fail";
  window.__auditResults.error = String(error.stack ?? error);
  window.__auditResults.done = true;
});

async function run() {
  for (const route of A11Y_ROUTES) {
    await auditRoute(route, 1280);
  }
  for (const route of RESPONSIVE_ROUTES) {
    for (const width of WIDTHS) {
      await auditRoute(route, width);
    }
  }
  const failed = window.__auditResults.failed;
  summary.textContent = failed
    ? `${failed} comprobaciones fallidas de ${window.__auditResults.results.length}`
    : `PASS: ${window.__auditResults.passed} comprobaciones sin errores`;
  summary.className = failed ? "fail" : "pass";
  document.title = failed ? "FAIL — Auditoría de interfaz" : "PASS — Auditoría de interfaz";
  window.__auditResults.done = true;
}

async function auditRoute(route, width) {
  await remove("meta", "lastRoute");
  const frame = document.createElement("iframe");
  frame.title = `Audit ${route.name} ${width}`;
  frame.style.position = "fixed";
  frame.style.left = "-10000px";
  frame.style.top = "0";
  frame.style.width = `${width}px`;
  frame.style.height = "900px";
  frame.style.border = "0";
  document.body.append(frame);

  try {
    await loadFrame(frame, `/${route.path}`);
    const doc = frame.contentDocument;
    await waitFor(() => doc.querySelector("h1"), 12000);
    await new Promise((resolve) => setTimeout(resolve, 120));
    const audit = auditDocument(doc, width);
    const result = { route: route.name, width, ...audit };
    window.__auditResults.results.push(result);
    if (audit.errors.length) window.__auditResults.failed += 1;
    else window.__auditResults.passed += 1;
    renderRow(result);
  } finally {
    frame.remove();
  }
}

function loadFrame(frame, url) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error(`Timeout cargando ${url}`)), 15000);
    frame.addEventListener("load", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
    frame.src = url;
  });
}

async function waitFor(predicate, timeout) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    if (predicate()) return;
    await new Promise((resolve) => setTimeout(resolve, 50));
  }
  throw new Error("La vista no cargó a tiempo");
}

function auditDocument(doc, width) {
  const errors = [];
  const warnings = [];
  const lang = doc.documentElement.lang;
  if (!["es", "en"].includes(lang)) errors.push(`lang inválido: ${lang || "vacío"}`);
  if (doc.querySelectorAll("main").length !== 1) errors.push("debe existir un main");
  if (doc.querySelectorAll("h1").length !== 1) errors.push(`h1: ${doc.querySelectorAll("h1").length}`);

  const ids = [...doc.querySelectorAll("[id]")].map((element) => element.id);
  const duplicates = ids.filter((id, index) => ids.indexOf(id) !== index);
  if (duplicates.length) errors.push(`IDs duplicados: ${[...new Set(duplicates)].join(", ")}`);

  for (const element of doc.querySelectorAll("a[href], button")) {
    if (element.closest("[hidden], [aria-hidden='true']")) continue;
    if (!accessibleName(element)) errors.push(`sin nombre accesible: ${element.tagName.toLowerCase()}`);
  }

  for (const element of doc.querySelectorAll("input, select, textarea")) {
    if (element.type === "hidden" || element.closest("[hidden], [aria-hidden='true']")) continue;
    if (!accessibleName(element)) errors.push(`control sin etiqueta: ${element.tagName.toLowerCase()}`);
  }

  for (const image of doc.querySelectorAll("img")) {
    if (!image.hasAttribute("alt")) errors.push(`img sin alt: ${image.src}`);
  }

  for (const frame of doc.querySelectorAll("iframe")) {
    if (!frame.getAttribute("title") && frame.getAttribute("aria-hidden") !== "true") {
      errors.push("iframe visible sin title");
    }
    const sandbox = frame.getAttribute("sandbox");
    if (sandbox === null) errors.push("iframe sin sandbox");
    if (sandbox?.includes("allow-scripts")) errors.push("iframe con allow-scripts");
  }

  for (const element of doc.querySelectorAll("[aria-controls], [aria-labelledby]")) {
    for (const attribute of ["aria-controls", "aria-labelledby"]) {
      const value = element.getAttribute(attribute);
      if (!value) continue;
      for (const id of value.split(/\s+/)) {
        if (!doc.getElementById(id)) errors.push(`${attribute} roto: ${id}`);
      }
    }
  }

  const headings = [...doc.querySelectorAll("h1,h2,h3,h4,h5,h6")].map((heading) =>
    Number(heading.tagName.slice(1))
  );
  for (let index = 1; index < headings.length; index += 1) {
    if (headings[index] > headings[index - 1] + 1) {
      warnings.push(`salto de encabezado h${headings[index - 1]}→h${headings[index]}`);
      break;
    }
  }

  const scrollWidth = doc.documentElement.scrollWidth;
  if (scrollWidth > width + 2) {
    errors.push(`overflow horizontal ${scrollWidth - width}px`);
  }

  return {
    errors,
    warnings,
    metrics: {
      controls: doc.querySelectorAll("input, select, textarea, button, a[href]").length,
      headings: headings.length,
      scrollWidth,
    },
  };
}

function accessibleName(element) {
  const labelledBy = element.getAttribute("aria-labelledby");
  if (labelledBy) {
    const text = labelledBy
      .split(/\s+/)
      .map((id) => element.ownerDocument.getElementById(id)?.textContent ?? "")
      .join(" ")
      .trim();
    if (text) return text;
  }
  const ariaLabel = element.getAttribute("aria-label");
  if (ariaLabel?.trim()) return ariaLabel.trim();
  if (element.labels?.length) {
    const text = [...element.labels].map((label) => label.textContent).join(" ").trim();
    if (text) return text;
  }
  const text = element.textContent?.trim();
  if (text) return text;
  return element.getAttribute("title")?.trim() ?? "";
}

function renderRow(result) {
  const row = document.createElement("tr");
  const status = result.errors.length ? "FAIL" : "PASS";
  row.append(
    cell(result.route),
    cell(String(result.width)),
    cell(status, result.errors.length ? "fail" : "pass"),
    cell(result.errors.join(" · ") || "—", result.errors.length ? "fail" : ""),
    cell(result.warnings.join(" · ") || "—", result.warnings.length ? "warn" : "")
  );
  body.append(row);
}

function cell(text, className = "") {
  const element = document.createElement("td");
  element.textContent = text;
  if (className) element.className = className;
  return element;
}
