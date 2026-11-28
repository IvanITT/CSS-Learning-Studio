import { h, icon } from "../core/dom.js";
import { t, pick, formatRelative } from "../i18n/i18n.js";
import { getProgressMap } from "../persistence/progress.js";
import { getRecentActivity } from "../persistence/activity.js";
import { computeOverview, moduleOverview } from "../core/progress-calc.js";
import { ring, progressBar } from "../components/progress.js";
import { sectionHead } from "./shared.js";

export async function renderDashboard({ content }) {
  let progress = {};
  let activity = [];
  try {
    progress = await getProgressMap();
    activity = await getRecentActivity(6);
  } catch {
    progress = {};
  }

  const overview = computeOverview({
    lessonIds: content.lessons.map((lesson) => lesson.id),
    exerciseIds: content.exercises.map((exercise) => exercise.id),
    progress,
  });
  const next = content.recommend(progress);
  const nextLesson = next.lesson ?? content.lessons[0];
  const nextExercise = next.exercise ?? content.getLessonExercises(nextLesson?.id ?? "")[0];
  const nextChallenge = next.challenge ?? null;
  const hasProgress = overview.done > 0;
  const challengesDone = Object.values(progress).filter(
    (record) => record.kind === "challenge" && record.status === "completed"
  ).length;
  const allDone =
    overview.total > 0 &&
    overview.done === overview.total &&
    challengesDone === content.challenges.length;

  const nextHref = next.kind === "challenge" && nextChallenge
    ? `#/challenge/${nextChallenge.id}`
    : next.kind === "exercise" && nextExercise
      ? `#/exercise/${nextExercise.id}`
      : nextLesson
        ? `#/lesson/${nextLesson.id}`
        : "#/course";
  const nextTitle = next.kind === "challenge" && nextChallenge
    ? pick(nextChallenge.title)
    : next.kind === "exercise" && nextExercise
      ? pick(nextExercise.title)
      : nextLesson
        ? pick(nextLesson.title)
        : t("course.title");
  const nextLabel = next.kind === "challenge"
    ? t("dashboard.nextChallenge")
    : next.kind === "exercise"
      ? t("dashboard.nextExercise")
      : t("dashboard.nextLesson");
  const nextCta = allDone
    ? t("dashboard.ctaReview")
    : hasProgress
      ? t("dashboard.ctaContinue")
      : t("dashboard.ctaStart");

  const stats = summarizeProgress(progress);

  const hero = h(
    "section",
    { class: "dash-hero" },
    h(
      "div",
      {},
      h("div", { class: "page-kicker", text: t("dashboard.kicker") }),
      h("h1", { text: t("dashboard.title") }),
      h("p", { class: "lead", text: t("dashboard.lead") }),
      h(
        "div",
        { class: "dash-hero-actions" },
        h("a", { class: "btn btn-primary btn-lg", href: nextHref }, h("span", { text: nextCta }), icon("arrow-right")),
        h("a", { class: "btn btn-lg", href: "#/course" }, h("span", { text: t("dashboard.viewCourse") }))
      ),
      h(
        "div",
        { class: "dash-hero-meta" },
        h("span", {}, icon("lock"), t("dashboard.metaOffline")),
        h("span", {}, icon("globe"), t("dashboard.metaBilingual")),
        h("span", {}, icon("layers"), t("dashboard.metaLocal"))
      )
    ),
    h(
      "aside",
      { class: "dash-hero-panel", "aria-label": t("dashboard.panelTitle") },
      h(
        "div",
        { class: "dash-hero-panel-head" },
        h("h2", { text: t("dashboard.panelTitle") }),
        h("span", { class: "badge badge-accent", text: t("dashboard.phaseBadge") })
      ),
      h(
        "div",
        { class: "dash-progress-line" },
        ring(overview.percent),
        h(
          "div",
          { class: "dash-progress-copy" },
          h("strong", { text: `${overview.percent}%` }),
          h("span", {
            text: t("dashboard.progressValue", {
              done: overview.done,
              total: overview.total,
            }),
          })
        )
      ),
      progressBar(overview.percent, { label: t("dashboard.progressLabel") }),
      h(
        "div",
        { class: "dash-panel-list" },
        panelItem("book", t("dashboard.lessons"), `${overview.lessonsDone}/${overview.lessonsTotal}`),
        panelItem("code", t("dashboard.exercises"), `${overview.exercisesDone}/${overview.exercisesTotal}`),
        panelItem(
          "target",
          t("dashboard.challenges"),
          `${challengesDone}/${content.counts.challenges ?? 0}`
        ),
        panelItem("layers", t("dashboard.reference"), String(content.counts.reference ?? 0))
      )
    )
  );

  const nextCard = h(
    "div",
    { class: "next-card" },
    h("span", { class: "next-card-icon", "aria-hidden": "true" }, icon("play")),
    h(
      "div",
      { class: "next-card-copy" },
      h("h3", { text: nextTitle }),
      h("p", {
        text:
          next.kind === "challenge"
            ? `${nextLabel} · ${t("common.minutes", { n: nextChallenge?.estimatedMinutes ?? 0 })}`
            : next.kind === "exercise"
              ? `${nextLabel} · ${t("dashboard.openExercise")}`
              : `${nextLabel} · ${t("common.minutes", { n: nextLesson?.estimatedMinutes ?? 0 })}`,
      })
    ),
    h(
      "a",
      { class: "btn btn-primary", href: nextHref },
      h("span", { text: nextCta }),
      icon("arrow-right")
    )
  );

  const moduleList = h(
    "div",
    { class: "module-list" },
    ...content.modules.map((item) => {
      const statsForModule = moduleOverview(item, content.lessons, content.exercises, progress);
      return h(
        "a",
        { class: "module-row", href: `#/course/${item.id}` },
        h("span", { class: "module-row-num", text: String(item.order ?? 1).padStart(2, "0") }),
        h(
          "span",
          { class: "module-row-copy" },
          h("strong", { text: pick(item.title) }),
          h("span", { text: pick(item.summary) })
        ),
        h(
          "span",
          { class: "module-row-progress" },
          progressBar(statsForModule.percent, { label: pick(item.title) })
        ),
        icon("chevron-right")
      );
    })
  );

  const activityCard = h(
    "section",
    { class: "card" },
    h(
      "div",
      { class: "card-head" },
      h("h2", { text: t("dashboard.activity") }),
      h("a", { href: "#/progress", text: t("dashboard.viewProgress") })
    ),
    h(
      "div",
      { class: "card-body" },
      activity.length > 0
        ? h(
            "ul",
            { class: "activity-list" },
            ...activity.map((entry) =>
              h(
                "li",
                { class: "activity-item" },
                h("span", { class: "activity-dot", "aria-hidden": "true" }),
                h(
                  "div",
                  { class: "activity-copy" },
                  h("strong", { text: t(`activity.${entry.type}`) }),
                  entry.title ? h("div", { text: pick(entry.title) }) : null,
                  h("time", {
                    text: formatRelative(entry.at),
                    datetime: new Date(entry.at).toISOString(),
                  })
                )
              )
            )
          )
        : h("p", { class: "muted small", text: t("dashboard.noActivity") })
    )
  );

  const statsCard = h(
    "section",
    { class: "card" },
    h("div", { class: "card-head" }, h("h2", { text: t("dashboard.stats") })),
    h(
      "div",
      { class: "card-body" },
      h(
        "div",
        { class: "stat-grid" },
        stat(t("dashboard.statLessons"), String(overview.lessonsDone), `${t("common.total")}: ${overview.lessonsTotal}`),
        stat(t("dashboard.statExercises"), String(overview.exercisesDone), `${t("common.total")}: ${overview.exercisesTotal}`),
        stat(t("dashboard.statAttempts"), String(stats.attempts), ""),
        stat(t("dashboard.statHints"), String(stats.hints), "")
      )
    )
  );

  return h(
    "div",
    { class: "view" },
    hero,
    h(
      "div",
      { class: "dash-grid" },
      h(
        "div",
        { class: "stack-6" },
        h(
          "section",
          { "aria-label": t("dashboard.next") },
          sectionHead(t("dashboard.next")),
          nextCard
        ),
        h(
          "section",
          { "aria-label": t("dashboard.moduleTitle") },
          sectionHead(
            t("dashboard.moduleTitle"),
            h("a", { href: "#/course", text: t("dashboard.viewCourse") })
          ),
          moduleList,
          h("div", { class: "notice-inline" }, icon("info"), h("span", {
            text: t("dashboard.availableNote", {
              lessons: overview.lessonsTotal,
              exercises: overview.exercisesTotal,
              challenges: content.counts.challenges ?? 0,
            }),
          }))
        )
      ),
      h("div", { class: "stack-4" }, activityCard, statsCard)
    )
  );
}

function panelItem(iconName, label, value) {
  return h(
    "div",
    { class: "dash-panel-item" },
    icon(iconName),
    h("span", { text: label }),
    h("strong", { text: value })
  );
}

function stat(label, value, note) {
  return h(
    "div",
    { class: "stat" },
    h("span", { class: "stat-label", text: label }),
    h("span", { class: "stat-value", text: value }),
    note ? h("span", { class: "stat-note", text: note }) : null
  );
}

function summarizeProgress(progress) {
  let attempts = 0;
  let hints = 0;
  for (const record of Object.values(progress)) {
    if (record.kind === "exercise" || record.kind === "challenge") {
      attempts += record.attempts ?? 0;
      hints += (record.hintsRevealed ?? []).length;
    }
  }
  return { attempts, hints };
}
