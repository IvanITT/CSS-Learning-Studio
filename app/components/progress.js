import { h } from "../core/dom.js";

export function ring(percent, { large = false, label = true } = {}) {
  const value = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  const element = h(
    "div",
    {
      class: `ring${large ? " ring--lg" : ""}`,
      role: "img",
      "aria-label": `${value}%`,
    },
    label ? h("span", { class: "ring-label", text: `${value}%`, "aria-hidden": "true" }) : null
  );
  element.style.setProperty("--p", String(value));
  return element;
}

export function progressBar(percent, { label = null } = {}) {
  const value = Math.max(0, Math.min(100, Math.round(Number(percent) || 0)));
  const track = h(
    "div",
    {
      class: "progress-track",
      role: "progressbar",
      "aria-valuemin": "0",
      "aria-valuemax": "100",
      "aria-valuenow": String(value),
      "aria-label": label ?? undefined,
    },
    h("div", { class: "progress-fill" })
  );
  track.style.setProperty("--p", String(value));
  return track;
}
