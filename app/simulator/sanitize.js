/**
 * Sanitizes learner HTML and builds the sandboxed preview document.
 *
 * The document is always rendered in an iframe with sandbox="" (opaque origin)
 * or in the hidden evaluation iframe with allow-same-origin but no scripts.
 * Both receive a strict CSP that blocks network, frames, forms, and scripts.
 */

const REMOVED_TAGS = "script, iframe, object, embed, base, link, meta, style";

export const PREVIEW_CSP = [
  "default-src 'none'",
  "script-src 'none'",
  "style-src 'unsafe-inline'",
  "img-src data:",
  "media-src data:",
  "font-src data:",
  "connect-src 'none'",
  "frame-src 'none'",
  "object-src 'none'",
  "form-action 'none'",
  "base-uri 'none'",
].join("; ");

export function sanitizeHtml(html) {
  const source = String(html ?? "").replace(/<base\b[^>]*>/gi, "");
  const doc = new DOMParser().parseFromString(source, "text/html");

  doc.querySelectorAll(REMOVED_TAGS).forEach((node) => node.remove());

  for (const element of doc.querySelectorAll("*")) {
    for (const attribute of [...element.attributes]) {
      const name = attribute.name.toLowerCase();
      const value = attribute.value.trim();

      if (name.startsWith("on") || name === "srcdoc") {
        element.removeAttribute(attribute.name);
        continue;
      }

      if (
        (name === "href" || name === "src" || name === "action" || name === "formaction" || name === "xlink:href") &&
        (/^\s*javascript:/i.test(value) || /^\s*(https?:)?\/\//i.test(value))
      ) {
        element.removeAttribute(attribute.name);
      }
    }
  }

  return doc.body ? doc.body.innerHTML : "";
}

export function buildPreviewDocument({ html = "", css = "", lang = "es" } = {}) {
  const safeHtml = sanitizeHtml(html);
  const safeCss = String(css ?? "").replace(/<\/style/gi, "<\\/style");
  const safeLang = /^[a-z-]{2,10}$/i.test(lang) ? lang : "es";

  return `<!DOCTYPE html>
<html lang="${safeLang}">
<head>
<meta charset="utf-8">
<meta http-equiv="Content-Security-Policy" content="${PREVIEW_CSP}">
<meta name="viewport" content="width=device-width, initial-scale=1">
<style>${safeCss}</style>
</head>
<body>${safeHtml}</body>
</html>`;
}

export function buildEvaluationDocument({ html = "", css = "", lang = "es" } = {}) {
  return buildPreviewDocument({ html, css, lang });
}

export function containsExternalResource(css) {
  const value = String(css ?? "");
  return /url\(\s*['"]?\s*(https?:)?\/\//i.test(value) || /@import\s+(url\()?['"]?\s*(https?:)?\/\//i.test(value);
}
