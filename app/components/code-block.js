import { h, icon, copyText } from "../core/dom.js";
import { t } from "../i18n/i18n.js";
import { highlightCss, highlightHtml } from "../simulator/highlight.js";

export function codeBlock({ code = "", lang = "css", copy = true } = {}) {
  const codeElement = h("code");
  let current = String(code);

  const highlight = h("pre", {}, codeElement);
  const label = h("span", { text: t("common.copy") });
  const copyButton = h(
    "button",
    {
      type: "button",
      class: "code-copy",
      "aria-label": t("common.copy"),
    },
    icon("copy"),
    label
  );

  const head = h(
    "div",
    { class: "code-card-head" },
    h("span", { class: "code-lang", text: lang }),
    copy ? copyButton : null
  );

  function setCode(next) {
    current = String(next ?? "");
    codeElement.replaceChildren(
      lang === "html" ? highlightHtml(current) : highlightCss(current)
    );
  }

  setCode(code);

  copyButton.addEventListener("click", async () => {
    const ok = await copyText(current);
    label.textContent = ok ? t("common.copied") : t("common.error");
    copyButton.setAttribute("aria-label", ok ? t("common.copied") : t("common.error"));
    setTimeout(() => {
      label.textContent = t("common.copy");
      copyButton.setAttribute("aria-label", t("common.copy"));
    }, 1600);
  });

  return {
    element: h("div", { class: "code-card" }, head, highlight),
    setCode,
  };
}

export { highlightCss, highlightHtml };
