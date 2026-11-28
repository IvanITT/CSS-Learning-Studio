import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import { getProgressMap } from "../persistence/progress.js";
import { computeOverview } from "../core/progress-calc.js";
import { progressBar } from "../components/progress.js";
import { pageHead, difficultyBadge, familyBadge, emptyState } from "./helpers.js";

export async function renderExercises({ content }) {
  let progress = {};
  try {
    progress = await getProgressMap();
  } catch {
    progress = {};
  }

  const overview = computeOverview({
    lessonIds: content.lessons.map((lesson) => lesson.id),
    exerciseIds: content.exercises.map((exercise) => exercise.id),
    progress,
  });

  const cards = content.exercises.map((exercise) => {
    const record = progress[`exercise:${exercise.id}`];
    const completed = record?.status === "completed";
    const attempts = record?.attempts ?? 0;
    const best = record?.bestScore ?? 0;
    const module = content.getModule(exercise.moduleId);
    const lesson = content.getLesson(exercise.lessonId);
    const status = completed ? "completed" : attempts > 0 ? "in-progress" : "not-started";

    return h(
      "article",
      {
        class: "exercise-card card",
        dataset: {
          search: normalize(`${pick(exercise.title)} ${pick(exercise.prompt)} ${(exercise.tags ?? []).join(" ")}`),
          module: exercise.moduleId,
          difficulty: exercise.difficulty,
          family: exercise.family,
          status,
        },
      },
      h(
        "div",
        { class: "exercise-card-top" },
        difficultyBadge(exercise.difficulty),
        familyBadge(exercise.family),
        h("span", {
          class: `badge ${completed ? "badge-ok" : ""}`.trim(),
          text: completed
            ? t("exercise.passLabel")
            : attempts > 0
              ? t("common.inProgress")
              : t("common.notStarted"),
        })
      ),
      h(
        "div",
        { class: "exercise-card-body" },
        h(
          "div",
          { class: "exercise-card-module" },
          h("span", { text: module ? t("course.moduleLabel", { n: module.order ?? 1 }) : "" }),
          lesson ? h("span", { text: `· ${pick(lesson.title)}` }) : null
        ),
        h(
          "h3",
          {},
          h("a", { href: `#/exercise/${exercise.id}`, text: pick(exercise.title) })
        ),
        h("p", { text: pick(exercise.prompt) }),
        h(
          "div",
          { class: "exercise-card-meta" },
          h("span", {}, icon("target"), t("exercises.requirementsCount", { count: exercise.requirements?.length ?? 0 })),
          attempts > 0
            ? h("span", {}, icon("chart"), t("exercises.bestScore", { score: Math.round(best) }))
            : null
        )
      ),
      h(
        "div",
        { class: "exercise-card-foot" },
        progressBar(best, { label: pick(exercise.title) }),
        h(
          "a",
          { class: "btn btn-primary btn-sm", href: `#/exercise/${exercise.id}` },
          h("span", { text: t("exercises.open") }),
          icon("arrow-right")
        )
      )
    );
  });

  const searchInput = h("input", {
    type: "search",
    class: "input",
    placeholder: t("exercises.filterSearchPlaceholder"),
    "aria-label": t("exercises.filterSearch"),
  });
  const moduleSelect = h(
    "select",
    { class: "select", "aria-label": t("exercises.filterModule") },
    h("option", { value: "all", text: t("exercises.filterModuleAll") }),
    ...content.modules.map((module) =>
      h("option", { value: module.id, text: pick(module.title) })
    )
  );
  const difficultySelect = h(
    "select",
    { class: "select", "aria-label": t("exercises.filterDifficulty") },
    h("option", { value: "all", text: t("exercises.filterDifficultyAll") }),
    ...["beginner", "intermediate", "advanced"].map((level) =>
      h("option", { value: level, text: t(`exercise.level.${level}`) })
    )
  );
  const statusSelect = h(
    "select",
    { class: "select", "aria-label": t("exercises.filterStatus") },
    h("option", { value: "all", text: t("exercises.filterStatusAll") }),
    h("option", { value: "not-started", text: t("common.notStarted") }),
    h("option", { value: "in-progress", text: t("common.inProgress") }),
    h("option", { value: "completed", text: t("exercise.passLabel") })
  );
  const resultsLabel = h("span", {
    class: "filter-results",
    "aria-live": "polite",
  });
  const clearButton = h(
    "button",
    { type: "button", class: "btn btn-ghost btn-sm" },
    icon("reset"),
    h("span", { text: t("exercises.filterClear") })
  );

  const library = h("div", { class: "exercise-library" }, ...cards);
  const noResults = h(
    "div",
    { class: "empty-state", hidden: true },
    icon("search"),
    h("h2", { text: t("exercises.noResults") }),
    h("p", { text: t("exercises.noResultsBody") })
  );

  function applyFilters() {
    const query = normalize(searchInput.value);
    let visible = 0;

    for (const card of cards) {
      const matches =
        (!query || card.dataset.search.includes(query)) &&
        (moduleSelect.value === "all" || card.dataset.module === moduleSelect.value) &&
        (difficultySelect.value === "all" || card.dataset.difficulty === difficultySelect.value) &&
        (statusSelect.value === "all" || card.dataset.status === statusSelect.value);
      card.hidden = !matches;
      if (matches) visible += 1;
    }

    library.hidden = visible === 0;
    noResults.hidden = visible > 0;
    resultsLabel.textContent = t("exercises.filterResults", {
      shown: visible,
      total: cards.length,
    });
  }

  for (const control of [searchInput, moduleSelect, difficultySelect, statusSelect]) {
    control.addEventListener("input", applyFilters);
    control.addEventListener("change", applyFilters);
  }
  clearButton.addEventListener("click", () => {
    searchInput.value = "";
    moduleSelect.value = "all";
    difficultySelect.value = "all";
    statusSelect.value = "all";
    applyFilters();
    searchInput.focus();
  });

  applyFilters();

  return h(
    "div",
    { class: "view" },
    pageHead({
      kicker: t("exercises.kicker"),
      title: t("exercises.title"),
      lead: t("exercises.lead"),
      actions: h("div", { class: "stack-2" },
        h("span", { class: "badge badge-accent", text: t("exercises.available") }),
        h("span", { class: "small muted", text: `${overview.exercisesDone}/${overview.exercisesTotal} ${t("dashboard.exercises").toLowerCase()}` })
      ),
    }),
    cards.length
      ? h(
          "section",
          { class: "library-filters", "aria-label": t("exercises.filterLabel") },
          h("div", { class: "filter-field filter-field--search" }, icon("search"), searchInput),
          moduleSelect,
          difficultySelect,
          statusSelect,
          clearButton,
          resultsLabel
        )
      : null,
    cards.length ? library : emptyState({ iconName: "code", title: t("exercises.empty"), body: t("error.noContent") }),
    cards.length ? noResults : null
  );
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase();
}

