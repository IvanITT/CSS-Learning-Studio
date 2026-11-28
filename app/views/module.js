import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import { getProgressMap } from "../persistence/progress.js";
import {
  moduleOverview,
  isComplete,
  lessonIsUnlocked,
  lessonsById,
} from "../core/progress-calc.js";
import { ring, progressBar } from "../components/progress.js";
import {
  breadcrumb,
  pageHead,
  difficultyBadge,
  emptyState,
} from "./helpers.js";

export async function renderModule({ content, moduleId }) {
  const module = content.getModule(moduleId);
  if (!module) {
    return h(
      "div",
      { class: "view" },
      breadcrumb([{ label: t("nav.course"), href: "#/course" }, { label: t("module.notFound") }]),
      emptyState({
        iconName: "book",
        title: t("module.notFound"),
        body: t("module.notFoundBody"),
        action: h("a", { class: "btn btn-primary", href: "#/course", text: t("module.backCourse") }),
      })
    );
  }

  let progress = {};
  try {
    progress = await getProgressMap();
  } catch {
    progress = {};
  }

  const lessons = content.getModuleLessons(module.id);
  const exercises = content.getModuleExercises(module.id);
  const stats = moduleOverview(module, content.lessons, content.exercises, progress);
  const lessonMap = lessonsById(content.lessons);

  const prerequisiteModules = (module.prerequisites ?? [])
    .map((id) => content.getModule(id))
    .filter(Boolean);
  const prerequisiteModuleStatus = prerequisiteModules.map((prerequisite) => {
    const prerequisiteLessons = content.getModuleLessons(prerequisite.id);
    const met =
      prerequisiteLessons.length > 0 &&
      prerequisiteLessons.every((lesson) => isComplete(progress, "lesson", lesson.id));
    return { module: prerequisite, met };
  });

  const unlockedIncomplete = lessons.find(
    (lesson) =>
      !isComplete(progress, "lesson", lesson.id) &&
      lessonIsUnlocked(lesson, lessonMap, progress)
  );
  const allComplete =
    lessons.length > 0 && lessons.every((lesson) => isComplete(progress, "lesson", lesson.id));
  const target = unlockedIncomplete ?? (allComplete ? lessons[0] : null);
  const ctaLabel = allComplete
    ? t("module.review")
    : stats.done > 0
      ? t("module.continue")
      : t("module.start");

  const lessonRows = lessons.map((lesson) => {
    const complete = isComplete(progress, "lesson", lesson.id);
    const unlocked = lessonIsUnlocked(lesson, lessonMap, progress);
    const record = progress[`lesson:${lesson.id}`];
    const reading = complete
      ? 100
      : Math.min(99, Math.max(0, record?.readingPercent ?? 0));
    const lessonExercises = content.getLessonExercises(lesson.id);
    const status = complete
      ? { label: t("lesson.completedBadge"), tone: "badge-ok" }
      : !unlocked
        ? { label: t("course.locked"), tone: "badge-warn" }
        : record
          ? { label: t("common.inProgress"), tone: "" }
          : { label: t("common.notStarted"), tone: "" };

    return h(
      "li",
      { class: `module-lesson-row${!unlocked ? " is-locked" : ""}` },
      h(
        "span",
        {
          class: `module-lesson-state${complete ? " is-complete" : ""}`,
          "aria-hidden": "true",
        },
        complete ? icon("check") : unlocked ? null : icon("lock")
      ),
      h(
        "div",
        { class: "module-lesson-copy" },
        h(
          "div",
          { class: "module-lesson-title" },
          h(
            "a",
            { href: `#/lesson/${lesson.id}` },
            h("span", { class: "module-lesson-num", text: `${module.order ?? 1}.${lesson.order ?? 1}` }),
            h("span", { text: pick(lesson.title) })
          ),
          h("span", { class: `badge ${status.tone}`.trim(), text: status.label })
        ),
        h("p", { class: "module-lesson-dek", text: pick(lesson.dek) }),
        h(
          "div",
          { class: "module-lesson-meta" },
          h("span", {}, icon("book"), t("common.minutes", { n: lesson.estimatedMinutes })),
          h("span", {}, icon("chart"), t("lesson.readingPercent", { percent: reading })),
          lessonExercises.length
            ? h("span", {}, icon("code"), t("course.exercisesCount", { count: lessonExercises.length }))
            : null
        ),
        lessonExercises.length
          ? h(
              "div",
              { class: "module-lesson-exercises" },
              ...lessonExercises.map((exercise) =>
                h(
                  "a",
                  { href: `#/exercise/${exercise.id}` },
                  icon(isComplete(progress, "exercise", exercise.id) ? "check-circle" : "code"),
                  h("span", { text: pick(exercise.title) }),
                  h("span", {
                    class: `badge ${isComplete(progress, "exercise", exercise.id) ? "badge-ok" : ""}`.trim(),
                    text: isComplete(progress, "exercise", exercise.id)
                      ? t("exercise.passLabel")
                      : t("exercise.kicker"),
                  })
                )
              )
            )
          : null
      ),
      h(
        "a",
        { class: "btn btn-sm module-lesson-open", href: `#/lesson/${lesson.id}` },
        h("span", { text: t("module.openLesson") }),
        icon("arrow-right")
      )
    );
  });

  return h(
    "div",
    { class: "view" },
    breadcrumb([
      { label: t("nav.course"), href: "#/course" },
      { label: pick(module.title) },
    ]),
    pageHead({
      kicker: t("module.kicker", { n: module.order ?? 1 }),
      title: pick(module.title),
      lead: pick(module.summary),
      actions: target
        ? h(
            "a",
            { class: "btn btn-primary", href: `#/lesson/${target.id}` },
            h("span", { text: ctaLabel }),
            icon("arrow-right")
          )
        : null,
    }),
    h(
      "div",
      { class: "module-meta" },
      difficultyBadge(module.level),
      h("span", {}, icon("book"), t("module.available", {
        available: lessons.length,
        planned: module.plannedLessons ?? lessons.length,
      })),
      h("span", {}, icon("chart"), t("module.estimated", { n: module.estimatedMinutes ?? 0 })),
      prerequisiteModules.length
        ? h(
            "span",
            { class: "module-prereq-inline" },
            icon("lock"),
            t("module.prerequisites"),
            ...prerequisiteModuleStatus.map(({ module: prerequisite, met }) =>
              h(
                "a",
                { href: `#/course/${prerequisite.id}` },
                h("span", { text: pick(prerequisite.title) }),
                h("span", {
                  class: `badge ${met ? "badge-ok" : "badge-warn"}`,
                  text: met ? t("lesson.prereqMet") : t("lesson.prereqPending"),
                })
              )
            )
          )
        : null
    ),
    h(
      "div",
      { class: "module-progress-card" },
      ring(stats.percent),
      h(
        "div",
        { class: "module-progress-copy" },
        h("h2", { text: t("module.progress") }),
        h("p", {
          text: `${stats.lessonsDone}/${stats.lessonsTotal} ${t("module.lessons").toLowerCase()} · ${stats.exercisesDone}/${stats.exercisesTotal} ${t("dashboard.exercises").toLowerCase()}`,
        })
      ),
      h(
        "div",
        { class: "module-progress-bar" },
        progressBar(stats.percent, { label: t("module.progress") })
      )
    ),
    lessons.length
      ? h(
          "section",
          { class: "card module-lessons-card" },
          h(
            "div",
            { class: "card-head" },
            h("h2", { text: t("module.lessons") }),
            h("span", { class: "badge badge-accent", text: t("module.available", {
              available: lessons.length,
              planned: module.plannedLessons ?? lessons.length,
            }) })
          ),
          h("ul", { class: "module-lessons" }, ...lessonRows)
        )
      : emptyState({ iconName: "book", title: t("module.lessons"), body: t("course.plannedNote") }),
    exercises.length
      ? h(
          "section",
          { class: "card module-exercises-card" },
          h("div", { class: "card-head" }, h("h2", { text: t("module.exercises") })),
          h(
            "div",
            { class: "card-body module-exercise-links" },
            ...exercises.map((exercise) =>
              h(
                "a",
                { href: `#/exercise/${exercise.id}` },
                icon("code"),
                h("span", { text: pick(exercise.title) }),
                h("span", {
                  class: `badge ${isComplete(progress, "exercise", exercise.id) ? "badge-ok" : ""}`.trim(),
                  text: isComplete(progress, "exercise", exercise.id)
                    ? t("exercise.passLabel")
                    : t("exercise.kicker"),
                })
              )
            )
          )
        )
      : null,
    lessons.length < (module.plannedLessons ?? lessons.length)
      ? h(
          "div",
          { class: "phase-note" },
          icon("info"),
          h(
            "div",
            {},
            h("strong", { text: t("course.phaseNoteTitle") }),
            h("p", { text: t("module.plannedNote") })
          )
        )
      : null
  );
}
