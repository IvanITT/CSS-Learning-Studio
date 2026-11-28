import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import { getProgressMap } from "../persistence/progress.js";
import { computeOverview, moduleOverview, isComplete, lessonIsUnlocked, lessonsById } from "../core/progress-calc.js";
import { ring, progressBar } from "../components/progress.js";
import { pageHead, difficultyBadge, emptyState } from "./helpers.js";

export async function renderCourse({ content }) {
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

  const lessonMap = lessonsById(content.lessons);

  const cards = content.modules.map((module) => {
    const lessons = content.getModuleLessons(module.id);
    const exercises = content.getModuleExercises(module.id);
    const stats = moduleOverview(module, content.lessons, content.exercises, progress);
    const incomplete = lessons.find(
      (lesson) =>
        !isComplete(progress, "lesson", lesson.id) &&
        lessonIsUnlocked(lesson, lessonMap, progress)
    );
    const allComplete =
      lessons.length > 0 && lessons.every((lesson) => isComplete(progress, "lesson", lesson.id));
    const target = incomplete ?? (allComplete ? lessons[0] : null);
    const cta = allComplete
      ? t("course.review")
      : stats.done > 0
        ? t("course.continue")
        : t("course.start");

    return h(
      "article",
      { class: "course-card" },
      h(
        "div",
        { class: "course-card-head" },
        h("span", { class: "course-card-num", text: String(module.order ?? 1).padStart(2, "0") }),
        h(
          "div",
          { class: "course-card-title" },
          h("h3", {}, h("a", { href: `#/course/${module.id}`, text: pick(module.title) })),
          h("span", { text: t("course.moduleLabel", { n: module.order ?? 1 }) })
        ),
        difficultyBadge(module.level)
      ),
      h(
        "div",
        { class: "course-card-body" },
        h("p", { text: pick(module.summary) }),
        h(
          "div",
          { class: "notice-inline" },
          icon("book"),
          h("span", {
            text: t("course.lessonsAvailable", {
              available: lessons.length,
              planned: module.plannedLessons ?? lessons.length,
            }),
          })
        )
      ),
      h(
        "div",
        { class: "course-card-foot" },
        h(
          "div",
          { class: "course-card-progress" },
          progressBar(stats.percent, { label: pick(module.title) })
        ),
        lessons.length
          ? h(
              "ul",
              { class: "course-lessons" },
              ...lessons.map((lesson) => {
                const complete = isComplete(progress, "lesson", lesson.id);
                const unlocked = lessonIsUnlocked(lesson, lessonMap, progress);
                const record = progress[`lesson:${lesson.id}`];
                const reading = complete
                  ? 100
                  : Math.min(99, Math.max(0, record?.readingPercent ?? 0));
                const lessonExercises = content.getLessonExercises(lesson.id);
                return h(
                  "li",
                  {},
                  h(
                    "a",
                    {
                      class: `course-lesson${unlocked ? "" : " is-locked"}`,
                      href: `#/lesson/${lesson.id}`,
                      title: unlocked ? undefined : t("course.locked"),
                    },
                    h(
                      "span",
                      {
                        class: `course-lesson-state${complete ? " is-complete" : ""}`,
                      },
                      complete ? icon("check") : unlocked ? null : icon("lock")
                    ),
                    h("span", { text: pick(lesson.title) }),
                    h("span", {
                      class: "course-lesson-time",
                      text: reading > 0 && !complete
                        ? t("course.readingPercent", { percent: reading })
                        : t("common.minutes", { n: lesson.estimatedMinutes }),
                    })
                  ),
                  lessonExercises.length
                    ? h(
                        "div",
                        { class: "course-lesson-extra" },
                        ...lessonExercises.map((exercise) =>
                          h(
                            "a",
                            { href: `#/exercise/${exercise.id}` },
                            icon("code"),
                            h("span", { text: pick(exercise.title) }),
                            isComplete(progress, "exercise", exercise.id)
                              ? h("span", { class: "badge badge-ok", text: t("exercise.passLabel") })
                              : null
                          )
                        )
                      )
                    : null
                );
              })
            )
          : h("p", { class: "muted small", text: t("course.plannedNote") }),
        h(
          "div",
          { class: "course-card-actions" },
          h(
            "a",
            {
              class: "btn btn-primary btn-sm",
              href: target ? `#/lesson/${target.id}` : `#/course/${module.id}`,
            },
            h("span", { text: target ? cta : t("course.openModule") }),
            icon("arrow-right")
          ),
          h("span", {
            class: "muted small",
            text: t("course.exercisesCount", { count: exercises.length }),
          })
        )
      )
    );
  });

  return h(
    "div",
    { class: "view" },
    pageHead({
      kicker: t("course.kicker"),
      title: t("course.title"),
      lead: t("course.lead"),
      actions: h("span", { class: "badge badge-accent", text: t("shell.phase") }),
    }),
    h(
      "div",
      { class: "course-intro" },
      ring(overview.percent, { label: true }),
      h(
        "div",
        { class: "course-intro-copy" },
        h("h2", { text: t("course.progressLabel") }),
        h("p", {
          text: `${overview.lessonsDone}/${overview.lessonsTotal} ${t("dashboard.lessons").toLowerCase()} · ${overview.exercisesDone}/${overview.exercisesTotal} ${t("dashboard.exercises").toLowerCase()}`,
        })
      ),
      h(
        "div",
        { class: "course-intro-progress" },
        progressBar(overview.percent, { label: t("course.progressLabel") })
      )
    ),
    cards.length
      ? h("div", { class: "course-grid" }, ...cards)
      : emptyState({
          iconName: "book",
          title: t("course.noModules"),
          body: t("error.noContent"),
        }),
    h(
      "div",
      { class: "phase-note" },
      icon("info"),
      h(
        "div",
        {},
        h("strong", { text: t("course.phaseNoteTitle") }),
        h("p", { text: t("course.phaseNote") })
      )
    )
  );
}
