import { h } from "../core/dom.js";
import { buildPreviewDocument } from "./sanitize.js";

/**
 * Visible preview. Always sandboxed with an opaque origin: no scripts, forms,
 * downloads, top navigation, storage, or access to the parent application.
 */
export function createPreview({ title, lang = "es" }) {
  const iframe = h("iframe", {
    class: "preview-frame",
    title,
    referrerpolicy: "no-referrer",
  });
  iframe.setAttribute("sandbox", "");

  const stage = h("div", { class: "preview-stage", dataset: { viewport: "fit" } }, iframe);

  function render({ html = "", css = "" } = {}) {
    iframe.srcdoc = buildPreviewDocument({ html, css, lang });
    return Date.now();
  }

  function setViewport(preset, custom = null) {
    const allowed = new Set(["fit", "desktop", "tablet", "mobile", "custom"]);
    const next = allowed.has(preset) ? preset : "fit";
    stage.dataset.viewport = next;

    if (next === "custom" && custom) {
      const width = Math.min(1920, Math.max(240, Math.round(Number(custom.width) || 1024)));
      const height = Math.min(1400, Math.max(320, Math.round(Number(custom.height) || 768)));
      stage.style.setProperty("--preview-w", `${width}px`);
      stage.style.setProperty("--preview-h", `${height}px`);
    }
  }

  function setLang(nextLang) {
    lang = nextLang;
  }

  return { element: stage, iframe, render, setViewport, setLang };
}
