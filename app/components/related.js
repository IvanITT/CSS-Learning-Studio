import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";

export function relatedList(items, limit = 6) {
  const visible = (items ?? []).slice(0, limit);
  if (!visible.length) return h("p", { class: "small muted", text: t("search.relatedEmpty") });
  return h(
    "ul",
    { class: "related-list" },
    ...visible.map((entry) =>
      h(
        "li",
        {},
        h(
          "a",
          { href: entry.url },
          h("span", { class: "related-type", text: t(`search.type.${entry.type}`) }),
          h("strong", { text: pick(entry.title) }),
          entry.summary ? h("span", { class: "related-summary", text: pick(entry.summary) }) : null,
          icon("chevron-right")
        )
      )
    )
  );
}
