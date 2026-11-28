import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import { getProgressMap } from "../persistence/progress.js";
import { pageHead, difficultyBadge, emptyState } from "./helpers.js";
import { progressBar } from "../components/progress.js";

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

export function trackBadge(track) {
  const variants = {
    short: "badge-ok",
    review: "badge-warn",
    multi: "badge-accent",
    project: "badge-ember",
    capstone: "badge-danger",
  };
  return h("span", {
    class: `badge ${variants[track] ?? ""}`.trim(),
    text: t(`challenge.track.${track}`),
  });
}

export async function renderChallenges({ content }) {
  let progress = {};
  try {
    progress = await getProgressMap();
  } catch {
    progress = {};
  }

  const cards = (content.challenges ?? []).map((challenge) => {
    const record = progress[`challenge:${challenge.id}`];
    const completed = record?.status === "completed";
    const attempts = record?.attempts ?? 0;
    const best = record?.bestScore ?? 0;
    const status = completed ? "completed" : attempts > 0 ? "in-progress" : "not-started";

    return h(
      "article",
      {
        class: "challenge-card card",
        dataset: {
          search: normalize(
            `${pick(challenge.title)} ${pick(challenge.summary)} ${pick(challenge.prompt)} ${(challenge.tags ?? []).join(" ")}`
          ),
          track: challenge.track,
          difficulty: challenge.difficulty,
          status,
        },
      },
      h(
        "div",
        { class: "challenge-card-top" },
        trackBadge(challenge.track),
        difficultyBadge(challenge.difficulty),
        h("span", {
          class: `badge ${completed ? "badge-ok" : ""}`.trim(),
          text: completed
            ? t("challenge.passLabel")
            : attempts > 0
              ? t("challenge.inProgress")
              : t("challenge.notStarted"),
        })
      ),
      h(
        "div",
        { class: "challenge-card-body" },
        h("h2", {}, h("a", { href: `#/challenge/${challenge.id}`, text: pick(challenge.title) })),
        h("p", { text: pick(challenge.summary) }),
        h(
          "div",
          { class: "challenge-card-meta" },
          h("span", {}, icon("target"), t("challenges.requirementsCount", { count: challenge.requirements?.length ?? 0 })),
          h("span", {}, icon("check-circle"), t("challenges.checklistCount", { count: challenge.checklist?.length ?? 0 })),
          h("span", {}, icon("clock"), t("common.minutes", { n: challenge.estimatedMinutes ?? 0 }))
        )
      ),
      h(
        "div",
        { class: "challenge-card-foot" },
        progressBar(best, { label: pick(challenge.title) }),
        h(
          "a",
          { class: "btn btn-primary btn-sm", href: `#/challenge/${challenge.id}` },
          h("span", { text: t("challenges.open") }),
          icon("arrow-right")
        )
      )
    );
  });

  const searchInput = h("input", {
    type: "search",
    class: "input",
    placeholder: t("challenges.searchPlaceholder"),
    "aria-label": t("challenges.search"),
  });
  const trackSelect = h(
    "select",
    { class: "select", "aria-label": t("challenges.filterTrack") },
    h("option", { value: "all", text: t("challenges.allTracks") }),
    ...["short", "review", "multi", "project", "capstone"].map((track) =>
      h("option", { value: track, text: t(`challenge.track.${track}`) })
    )
  );
  const difficultySelect = h(
    "select",
    { class: "select", "aria-label": t("challenges.filterDifficulty") },
    h("option", { value: "all", text: t("challenges.allDifficulty") }),
    ...["beginner", "intermediate", "advanced"].map((level) =>
      h("option", { value: level, text: t(`exercise.level.${level}`) })
    )
  );
  const statusSelect = h(
    "select",
    { class: "select", "aria-label": t("challenges.filterStatus") },
    h("option", { value: "all", text: t("challenges.allStatus") }),
    h("option", { value: "not-started", text: t("challenge.notStarted") }),
    h("option", { value: "in-progress", text: t("challenge.inProgress") }),
    h("option", { value: "completed", text: t("challenge.passLabel") })
  );
  const resultsLabel = h("span", { class: "filter-results", "aria-live": "polite" });
  const clearButton = h(
    "button",
    { type: "button", class: "btn btn-ghost btn-sm" },
    icon("reset"),
    h("span", { text: t("challenges.clear") })
  );

  const library = h("div", { class: "challenge-library" }, ...cards);
  const noResults = emptyState({
    iconName: "search",
    title: t("challenges.noResults"),
    body: t("challenges.noResultsBody"),
  });
  noResults.hidden = true;

  function applyFilters() {
    const needle = normalize(searchInput.value);
    let visible = 0;
    for (const card of cards) {
      const matches =
        (!needle || card.dataset.search.includes(needle)) &&
        (trackSelect.value === "all" || card.dataset.track === trackSelect.value) &&
        (difficultySelect.value === "all" || card.dataset.difficulty === difficultySelect.value) &&
        (statusSelect.value === "all" || card.dataset.status === statusSelect.value);
      card.hidden = !matches;
      if (matches) visible += 1;
    }
    library.hidden = visible === 0;
    noResults.hidden = visible > 0;
    resultsLabel.textContent = t("challenges.results", { shown: visible, total: cards.length });
  }

  searchInput.addEventListener("input", applyFilters);
  trackSelect.addEventListener("change", applyFilters);
  difficultySelect.addEventListener("change", applyFilters);
  statusSelect.addEventListener("change", applyFilters);
  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    trackSelect.value = "all";
    difficultySelect.value = "all";
    statusSelect.value = "all";
    applyFilters();
    searchInput.focus();
  });

  const view = h(
    "div",
    { class: "view challenges-view" },
    pageHead({
      kicker: t("challenges.kicker"),
      title: t("challenges.title"),
      lead: t("challenges.lead"),
    }),
    h(
      "div",
      { class: "library-filters", role: "search", "aria-label": t("challenges.search") },
      h("div", { class: "filter-field filter-field--search" }, icon("search"), searchInput),
      trackSelect,
      difficultySelect,
      statusSelect,
      resultsLabel,
      clearButton
    ),
    library,
    noResults
  );

  applyFilters();
  return view;
}
