import { h, icon } from "../core/dom.js";
import { getRelatedEntries } from "../content/related.js";
import { relatedList } from "../components/related.js";
import { t, pick } from "../i18n/i18n.js";
import { breadcrumb, pageHead, errorState } from "./helpers.js";

function labelFor(prefix, value) {
  const slug = String(value ?? "").toLowerCase().replace(/\s+/g, "-");
  const key = `${prefix}.${slug}`;
  const label = t(key);
  return label === key ? value : label;
}

function codeBlock(code, lang = "css") {
  return h(
    "pre",
    { class: "code-block", "aria-label": lang },
    h("code", { text: code })
  );
}

function proseBlock(title, value) {
  if (!value || !pick(value)) return null;
  return h(
    "section",
    { class: "reference-section" },
    h("h2", { text: title }),
    h("p", { text: pick(value) })
  );
}

export function renderReferenceEntry({ content, referenceId }) {
  const entry = content.getReference?.(referenceId) ?? null;

  if (!entry) {
    return h(
      "div",
      { class: "view reference-view" },
      breadcrumb([{ label: t("reference.title"), href: "#/reference" }, { label: t("reference.notFound") }]),
      errorState({
        title: t("reference.notFound"),
        body: t("reference.notFoundBody"),
        action: h("a", { class: "btn btn-primary", href: "#/reference", text: t("reference.back") }),
      })
    );
  }

  const related = content.getRelatedReference?.(entry) ?? [];
  const lessons = (entry.lessons ?? [])
    .map((id) => content.getLesson(id))
    .filter(Boolean);

  return h(
    "div",
    { class: "view reference-view reference-entry" },
    breadcrumb([
      { label: t("reference.title"), href: "#/reference" },
      { label: entry.name },
    ]),
    pageHead({
      kicker: labelFor("reference.kind", entry.kind),
      title: entry.name,
      lead: pick(entry.purpose),
      actions: h(
        "div",
        { class: "reference-detail-badges" },
        h("span", { class: "badge", text: labelFor("reference.category", entry.category) }),
        h("span", {
          class: `badge ${entry.status === "stable" ? "badge-ok" : "badge-warn"}`,
          text: labelFor("reference.status", entry.status),
        }),
        h("span", { class: "badge", text: labelFor("reference.baseline", entry.baseline) })
      ),
    }),

    h(
      "div",
      { class: "reference-detail-grid" },
      h(
        "article",
        { class: "reference-detail-main card" },
        h(
          "section",
          { class: "reference-section" },
          h("h2", { text: t("reference.syntax") }),
          codeBlock(entry.syntax, "css")
        ),
        h(
          "section",
          { class: "reference-section" },
          h("h2", { text: t("reference.example") }),
          codeBlock(entry.example?.css ?? "", "css"),
          entry.example?.html ? codeBlock(entry.example.html, "html") : null
        ),
        entry.values?.length
          ? h(
              "section",
              { class: "reference-section" },
              h("h2", { text: t("reference.values") }),
              h(
                "dl",
                { class: "reference-values" },
                ...entry.values.flatMap((item) => [
                  h("dt", {}, h("code", { text: item.value })),
                  h("dd", { text: pick(item.note) }),
                ])
              )
            )
          : null,
        proseBlock(t("reference.notes"), entry.notes),
        proseBlock(t("reference.a11y"), entry.a11y),
        proseBlock(t("reference.compat"), entry.compat)
      ),
      h(
        "aside",
        { class: "reference-detail-side" },
        related.length
          ? h(
              "section",
              { class: "card reference-side-card" },
              h("h2", { text: t("reference.related") }),
              h(
                "ul",
                { class: "reference-link-list" },
                ...related.map((item) =>
                  h("li", {}, h("a", { href: `#/reference/${item.id}`, text: item.name }))
                )
              )
            )
          : null,
        h(
          "section",
          { class: "card reference-side-card related-card" },
          h("h2", { text: t("search.related") }),
          relatedList(getRelatedEntries(content, entry, "reference", 6))
        ),
        lessons.length
          ? h(
              "section",
              { class: "card reference-side-card" },
              h("h2", { text: t("reference.lessons") }),
              h(
                "ul",
                { class: "reference-link-list" },
                ...lessons.map((lesson) =>
                  h(
                    "li",
                    {},
                    h("a", { href: `#/lesson/${lesson.id}` }, icon("book"), h("span", { text: pick(lesson.title) }))
                  )
                )
              )
            )
          : null,
        h(
          "section",
          { class: "card reference-side-card" },
          h(
            "a",
            { class: "btn btn-ghost btn-sm", href: "#/reference" },
            icon("arrow-left"),
            h("span", { text: t("reference.back") })
          )
        )
      )
    )
  );
}
