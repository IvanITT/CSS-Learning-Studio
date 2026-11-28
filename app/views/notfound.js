import { h } from "../core/dom.js";
import { t } from "../i18n/i18n.js";

export function renderNotFound({ path = "" } = {}) {
  return h(
    "div",
    { class: "view" },
    h(
      "div",
      { class: "notfound" },
      h("div", { class: "notfound-code", text: "404" }),
      h("h1", { text: t("notFound.title") }),
      h("p", { class: "muted", text: t("notFound.body") }),
      path ? h("code", { text: path }) : null,
      h(
        "div",
        { class: "cluster" },
        h("a", { class: "btn btn-primary", href: "#/", text: t("notFound.home") }),
        h("a", { class: "btn", href: "#/course", text: t("course.title") })
      )
    )
  );
}
