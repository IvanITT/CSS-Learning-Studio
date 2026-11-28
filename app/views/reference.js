import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import { pageHead, emptyState } from "./helpers.js";

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

function labelFor(prefix, value) {
  const slug = String(value ?? "").toLowerCase().replace(/\s+/g, "-");
  const key = `${prefix}.${slug}`;
  const label = t(key);
  return label === key ? value : label;
}

export function renderReference({ content, query = {} }) {
  const entries = content.reference ?? [];
  const categories = [...new Set(entries.map((entry) => entry.category).filter(Boolean))].sort();

  const searchInput = h("input", {
    type: "search",
    class: "input",
    value: query.q ?? "",
    placeholder: t("reference.searchPlaceholder"),
    "aria-label": t("reference.search"),
  });
  const kindSelect = h(
    "select",
    { class: "select", "aria-label": t("reference.kind") },
    h("option", { value: "all", text: t("reference.allKinds") }),
    ...["property", "selector", "at-rule", "function", "unit", "concept"].map((kind) =>
      h("option", { value: kind, text: labelFor("reference.kind", kind) })
    )
  );
  const categorySelect = h(
    "select",
    { class: "select", "aria-label": t("reference.category") },
    h("option", { value: "all", text: t("reference.allCategories") }),
    ...categories.map((category) =>
      h("option", { value: category, text: labelFor("reference.category", category) })
    )
  );
  const statusSelect = h(
    "select",
    { class: "select", "aria-label": t("reference.status") },
    h("option", { value: "all", text: t("reference.allStatuses") }),
    ...["stable", "limited", "experimental", "deprecated", "obsolete"].map((status) =>
      h("option", { value: status, text: labelFor("reference.status", status) })
    )
  );

  if (["property", "selector", "at-rule", "function", "unit", "concept"].includes(query.kind)) {
    kindSelect.value = query.kind;
  }
  if (categories.includes(query.category)) categorySelect.value = query.category;
  if (["stable", "limited", "experimental", "deprecated", "obsolete"].includes(query.status)) {
    statusSelect.value = query.status;
  }

  const resultsLabel = h("span", { class: "filter-results", "aria-live": "polite" });
  const clearButton = h(
    "button",
    { type: "button", class: "btn btn-ghost btn-sm" },
    icon("reset"),
    h("span", { text: t("reference.clear") })
  );

  const cards = entries.map((entry) => {
    const search = normalize(
      [
        entry.name,
        entry.syntax,
        entry.category,
        pick(entry.purpose),
        pick(entry.notes),
        ...(entry.values ?? []).map((value) => value.value),
      ].join(" ")
    );
    return h(
      "article",
      {
        class: "reference-card card",
        dataset: {
          search,
          kind: entry.kind,
          category: entry.category,
          status: entry.status,
        },
      },
      h(
        "div",
        { class: "reference-card-top" },
        h("span", { class: "badge", text: labelFor("reference.kind", entry.kind) }),
        h("span", {
          class: `badge ${entry.status === "stable" ? "badge-ok" : "badge-warn"}`,
          text: labelFor("reference.status", entry.status),
        })
      ),
      h(
        "div",
        { class: "reference-card-body" },
        h("div", { class: "reference-category", text: labelFor("reference.category", entry.category) }),
        h("h2", {}, h("a", { href: `#/reference/${entry.id}`, text: entry.name })),
        h("code", { class: "reference-syntax", text: entry.syntax }),
        h("p", { text: pick(entry.purpose) })
      ),
      h(
        "div",
        { class: "reference-card-foot" },
        h("span", { text: labelFor("reference.baseline", entry.baseline) }),
        h("a", { href: `#/reference/${entry.id}`, text: t("reference.open") })
      )
    );
  });

  const library = h("div", { class: "reference-library" }, ...cards);
  const noResults = emptyState({
    iconName: "search",
    title: t("reference.noResults"),
    body: t("reference.noResultsBody"),
  });
  noResults.hidden = true;

  function applyFilters({ syncUrl = true } = {}) {
    const needle = normalize(searchInput.value);
    let visible = 0;
    for (const card of cards) {
      const matches =
        (!needle || card.dataset.search.includes(needle)) &&
        (kindSelect.value === "all" || card.dataset.kind === kindSelect.value) &&
        (categorySelect.value === "all" || card.dataset.category === categorySelect.value) &&
        (statusSelect.value === "all" || card.dataset.status === statusSelect.value);
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    library.hidden = visible === 0;
    noResults.hidden = visible > 0;
    resultsLabel.textContent = t("reference.results", { shown: visible, total: entries.length });

    if (syncUrl) {
      const params = new URLSearchParams();
      if (searchInput.value.trim()) params.set("q", searchInput.value.trim());
      if (kindSelect.value !== "all") params.set("kind", kindSelect.value);
      if (categorySelect.value !== "all") params.set("category", categorySelect.value);
      if (statusSelect.value !== "all") params.set("status", statusSelect.value);
      const suffix = params.toString();
      history.replaceState(null, "", `#/reference${suffix ? `?${suffix}` : ""}`);
    }
  }

  searchInput.addEventListener("input", () => applyFilters());
  kindSelect.addEventListener("change", () => applyFilters());
  categorySelect.addEventListener("change", () => applyFilters());
  statusSelect.addEventListener("change", () => applyFilters());
  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    kindSelect.value = "all";
    categorySelect.value = "all";
    statusSelect.value = "all";
    applyFilters();
    searchInput.focus();
  });

  const view = h(
    "div",
    { class: "view reference-view" },
    pageHead({
      kicker: t("reference.kicker"),
      title: t("reference.title"),
      lead: t("reference.lead"),
    }),
    h(
      "div",
      { class: "library-filters reference-filters", role: "search", "aria-label": t("reference.search") },
      h("div", { class: "filter-field filter-field--search" }, icon("search"), searchInput),
      kindSelect,
      categorySelect,
      statusSelect,
      resultsLabel,
      clearButton
    ),
    library,
    noResults
  );

  applyFilters({ syncUrl: false });
  return view;
}
