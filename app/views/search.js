import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import { getProgressMap } from "../persistence/progress.js";
import { SEARCH_TYPES, searchIndex } from "../search/search.js";
import { pageHead, emptyState } from "./helpers.js";

const TYPE_VARIANTS = {
  module: "badge-accent",
  lesson: "badge-ok",
  exercise: "badge-warn",
  challenge: "badge-ember",
  reference: "",
};

export async function renderSearch({ content, query = {} }) {
  let progress = {};
  try {
    progress = await getProgressMap();
  } catch {
    progress = {};
  }

  const searchInput = h("input", {
    type: "search",
    class: "input search-input",
    value: query.q ?? "",
    placeholder: t("search.placeholder"),
    autocomplete: "off",
    "aria-label": t("search.label"),
  });
  const typeSelect = selectFilter("search.filterType", [
    ["all", t("search.allTypes")],
    ...SEARCH_TYPES.map((type) => [type, t(`search.type.${type}`)]),
  ], query.type ?? "all");
  const moduleSelect = selectFilter("search.filterModule", [
    ["all", t("search.allModules")],
    ...content.modules.map((module) => [module.id, pick(module.title)]),
  ], query.module ?? "all");
  const difficultySelect = selectFilter("search.filterDifficulty", [
    ["all", t("search.allDifficulties")],
    ["beginner", t("exercise.level.beginner")],
    ["intermediate", t("exercise.level.intermediate")],
    ["advanced", t("exercise.level.advanced")],
  ], query.difficulty ?? "all");
  const trackSelect = selectFilter("search.filterTrack", [
    ["all", t("search.allTracks")],
    ["short", t("challenge.track.short")],
    ["review", t("challenge.track.review")],
    ["multi", t("challenge.track.multi")],
    ["project", t("challenge.track.project")],
    ["capstone", t("challenge.track.capstone")],
  ], query.track ?? "all");

  const resultsHost = h("div", { class: "search-results-host" });
  const resultsLabel = h("p", {
    class: "filter-results",
    role: "status",
    "aria-live": "polite",
  });
  const clearButton = h(
    "button",
    { type: "button", class: "btn btn-ghost btn-sm" },
    icon("close"),
    h("span", { text: t("search.clear") })
  );

  function applyFilters() {
    const options = {
      type: typeSelect.value,
      moduleId: moduleSelect.value,
      difficulty: difficultySelect.value,
      track: trackSelect.value,
      limit: 60,
    };
    const { total, results } = searchIndex(content.searchIndex, searchInput.value, options);
    renderResults(results, total);
    updateUrl();
  }

  function renderResults(results, total) {
    resultsLabel.textContent = total > results.length
      ? t("search.resultCountLimited", { shown: results.length, total })
      : t("search.resultCount", { total });
    resultsHost.replaceChildren(
      results.length
        ? h(
            "ul",
            { class: "search-results" },
            ...results.map((entry) => searchResult(entry))
          )
        : emptyState({
            iconName: "search",
            title: t("search.noResultsTitle"),
            body: t("search.noResultsBody"),
          })
    );
  }

  function updateUrl() {
    const params = new URLSearchParams();
    if (searchInput.value.trim()) params.set("q", searchInput.value.trim());
    if (typeSelect.value !== "all") params.set("type", typeSelect.value);
    if (moduleSelect.value !== "all") params.set("module", moduleSelect.value);
    if (difficultySelect.value !== "all") params.set("difficulty", difficultySelect.value);
    if (trackSelect.value !== "all") params.set("track", trackSelect.value);
    const suffix = params.toString();
    history.replaceState(null, "", `#/search${suffix ? `?${suffix}` : ""}`);
  }

  searchInput.addEventListener("input", applyFilters);
  for (const select of [typeSelect, moduleSelect, difficultySelect, trackSelect]) {
    select.addEventListener("change", applyFilters);
  }
  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    for (const select of [typeSelect, moduleSelect, difficultySelect, trackSelect]) {
      select.value = "all";
    }
    applyFilters();
    searchInput.focus();
  });

  const form = h(
    "form",
    {
      class: "search-form",
      role: "search",
      onsubmit: (event) => event.preventDefault(),
    },
    h("div", { class: "search-field" }, icon("search"), searchInput),
    h(
      "div",
      { class: "search-filters" },
      typeSelect,
      moduleSelect,
      difficultySelect,
      trackSelect,
      clearButton
    )
  );

  applyFilters();
  return h(
    "div",
    { class: "view search-view" },
    pageHead({
      kicker: t("search.kicker"),
      title: t("search.title"),
      lead: t("search.lead", { total: content.searchIndex.length }),
    }),
    continueCard(content, progress),
    form,
    resultsLabel,
    resultsHost
  );
}

function searchResult(entry) {
  const module = entry.moduleId;
  return h(
    "li",
    {},
    h(
      "a",
      { class: "search-result", href: entry.url },
      h("span", { class: `badge ${TYPE_VARIANTS[entry.type] ?? ""}`.trim(), text: t(`search.type.${entry.type}`) }),
      h(
        "div",
        { class: "search-result-copy" },
        h("strong", { text: pick(entry.title) }),
        entry.summary ? h("p", { text: pick(entry.summary) }) : null,
        h(
          "span",
          { class: "search-result-meta" },
          module ? t("search.moduleLabel", { module }) : null,
          entry.difficulty ? t(`exercise.level.${entry.difficulty}`) : null,
          entry.track ? t(`challenge.track.${entry.track}`) : null,
          entry.minutes ? t("common.minutes", { n: entry.minutes }) : null
        )
      ),
      icon("chevron-right")
    )
  );
}

function continueCard(content, progress) {
  if (!progress || Object.keys(progress).length === 0) return null;
  const next = content.recommend(progress);
  if (!next || next.exhausted) return null;
  const item = next.challenge ?? next.exercise ?? next.lesson;
  if (!item) return null;
  const href = next.kind === "challenge"
    ? `#/challenge/${item.id}`
    : next.kind === "exercise"
      ? `#/exercise/${item.id}`
      : `#/lesson/${item.id}`;
  return h(
    "section",
    { class: "search-continue" },
    h("span", { class: "search-continue-icon" }, icon("play")),
    h(
      "div",
      {},
      h("strong", { text: t("dashboard.continueLabel") }),
      h("span", { text: pick(item.title) })
    ),
    h("a", { class: "btn btn-sm btn-primary", href }, t("dashboard.ctaContinue"), icon("arrow-right"))
  );
}

function selectFilter(labelKey, options, selected) {
  return h(
    "select",
    { class: "select", "aria-label": t(labelKey) },
    ...options.map(([value, label]) =>
      h("option", { value, text: label, selected: value === selected || null })
    )
  );
}
