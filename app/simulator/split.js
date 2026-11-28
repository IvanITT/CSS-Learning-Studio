import { h } from "../core/dom.js";
import { t } from "../i18n/i18n.js";

export const MIN_SPLIT = 35;
export const MAX_SPLIT = 75;
export const DEFAULT_SPLIT = 55;

export function clampSplit(value) {
  const number = Number(value);
  if (!Number.isFinite(number)) return DEFAULT_SPLIT;
  return Math.min(MAX_SPLIT, Math.max(MIN_SPLIT, Math.round(number)));
}

/**
 * Vertical splitter between the editor and the preview. Supports pointer drag,
 * arrow keys (Shift for larger steps), Home to reset, and double-click reset.
 */
export function createPanelSplit({ initial = DEFAULT_SPLIT, onChange = null } = {}) {
  let value = clampSplit(initial);
  let stage = null;
  let dragging = false;
  let destroyController = new AbortController();

  const element = h("div", {
    class: "splitter",
    role: "separator",
    "aria-orientation": "vertical",
    "aria-valuemin": String(MIN_SPLIT),
    "aria-valuemax": String(MAX_SPLIT),
    "aria-valuenow": String(value),
    "aria-label": t("split.label"),
    tabindex: "0",
    title: t("split.title"),
  });

  function apply(next, { notify = true } = {}) {
    value = clampSplit(next);
    element.setAttribute("aria-valuenow", String(value));
    if (stage) stage.style.setProperty("--split", String(value));
    if (notify && onChange) onChange(value);
  }

  function isStacked() {
    return window.matchMedia("(max-width: 900px)").matches;
  }

  function onPointerDown(event) {
    if (isStacked() || event.button !== 0) return;
    dragging = true;
    element.setPointerCapture?.(event.pointerId);
    element.classList.add("is-dragging");
    document.body.classList.add("is-resizing");
    event.preventDefault();
  }

  function onPointerMove(event) {
    if (!dragging || !stage) return;
    const rect = stage.getBoundingClientRect();
    if (!rect.width) return;
    const percent = ((event.clientX - rect.left) / rect.width) * 100;
    apply(percent, { notify: false });
  }

  function onPointerUp(event) {
    if (!dragging) return;
    dragging = false;
    element.releasePointerCapture?.(event.pointerId);
    element.classList.remove("is-dragging");
    document.body.classList.remove("is-resizing");
    apply(value);
  }

  function onKeyDown(event) {
    if (isStacked()) return;
    const step = event.shiftKey ? 5 : 2;
    let next = null;

    if (event.key === "ArrowLeft") next = value - step;
    else if (event.key === "ArrowRight") next = value + step;
    else if (event.key === "Home") next = DEFAULT_SPLIT;

    if (next === null) return;
    event.preventDefault();
    apply(next);
  }

  function onDoubleClick() {
    if (isStacked()) return;
    apply(DEFAULT_SPLIT);
  }

  function attach(container) {
    stage = container;
    stage.style.setProperty("--split", String(value));
    stage.dataset.split = "custom";
  }

  function destroy() {
    destroyController.abort();
    document.body.classList.remove("is-resizing");
  }

  const signal = destroyController.signal;
  element.addEventListener("pointerdown", onPointerDown, { signal });
  element.addEventListener("pointermove", onPointerMove, { signal });
  element.addEventListener("pointerup", onPointerUp, { signal });
  element.addEventListener("pointercancel", onPointerUp, { signal });
  element.addEventListener("keydown", onKeyDown, { signal });
  element.addEventListener("dblclick", onDoubleClick, { signal });

  return {
    element,
    attach,
    getValue: () => value,
    setValue: (next) => apply(next),
    reset: () => apply(DEFAULT_SPLIT),
    destroy,
  };
}
