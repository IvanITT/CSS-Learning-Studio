import { h, icon } from "../core/dom.js";
import { t } from "../i18n/i18n.js";

export function toast(message, { tone = "info", duration = 4200 } = {}) {
  const region = document.getElementById("toast-region");
  if (!region) return;

  const iconName = tone === "error" ? "alert" : tone === "ok" ? "check-circle" : "info";
  const closeButton = h(
    "button",
    {
      type: "button",
      class: "toast-close",
      "aria-label": t("dialog.close"),
    },
    icon("close")
  );
  const element = h(
    "div",
    {
      class: `toast${tone === "error" ? " toast--error" : tone === "ok" ? " toast--ok" : ""}`,
      role: tone === "error" ? "alert" : "status",
    },
    icon(iconName),
    h("div", { class: "toast-copy", text: String(message) }),
    closeButton
  );

  region.append(element);

  const remove = () => {
    element.classList.add("is-leaving");
    setTimeout(() => element.remove(), 220);
  };

  const timer = setTimeout(remove, duration);
  closeButton.addEventListener("click", () => {
    clearTimeout(timer);
    remove();
  });
}
