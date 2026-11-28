import { h, icon } from "../core/dom.js";
import { t, pick, formatRelative, formatDuration } from "../i18n/i18n.js";
import { getProgressMap, getRecentAttempts } from "../persistence/progress.js";
import { getRecentActivity } from "../persistence/activity.js";
import { getAllDrafts } from "../persistence/drafts.js";
import { computeOverview, moduleOverview, studyStreaks } from "../core/progress-calc.js";
import { ring, progressBar } from "../components/progress.js";
import { pageHead } from "./helpers.js";

export async function renderProgress({ content }) {
  const [progressResult, attemptsResult, activityResult, draftsResult] =
    await Promise.allSettled([
      getProgressMap(),
      getRecentAttempts(10),
      getRecentActivity(400),
      getAllDrafts(),
    ]);

  const progress = progressResult.status === "fulfilled" ? progressResult.value : {};
  const attempts = attemptsResult.status === "fulfilled" ? attemptsResult.value : [];
  const activity = activityResult.status === "fulfilled" ? activityResult.value : [];
  const drafts = draftsResult.status === "fulfilled" ? draftsResult.value : [];
  const storageOk = progressResult.status === "fulfilled";

  const overview = computeOverview({
    lessonIds: content.lessons.map((lesson) => lesson.id),
    exerciseIds: content.exercises.map((exercise) => exercise.id),
    challengeIds: content.challenges.map((challenge) => challenge.id),
    progress,
  });

  const records = Object.values(progress);
  const hintsUsed = records.reduce(
    (sum, record) => sum + (record.hintsRevealed?.length ?? 0),
    0
  );
  const attemptsTotal = records.reduce(
    (sum, record) => sum + (record.attempts ?? 0),
    0
  );
  const activeMs = records.reduce((sum, record) => sum + (record.activeMs ?? 0), 0);
  const streaks = studyStreaks(activity);

  const breakdown = content.modules.map((module) => {
    const stats = moduleOverview(module, content.lessons, content.exercises, progress);
    return h(
      "div",
      { class: "breakdown-row" },
      h(
        "div",
        { class: "breakdown-head" },
        h("strong", { text: pick(module.title) }),
        h("span", {
          text: t("progress.moduleProgress", {
            done: stats.done,
            total: stats.total,
          }),
        })
      ),
      progressBar(stats.percent, { label: pick(module.title) })
    );
  });

  const attemptList = attempts.length
    ? h(
        "ul",
        { class: "attempt-list" },
        ...attempts.map((attempt) => {
          const item = attempt.exerciseId
            ? content.getExercise(attempt.exerciseId)
            : content.getChallenge(attempt.challengeId);
          const kind = attempt.challengeId ? t("challenge.kicker") : t("exercise.kicker");
          return h(
            "li",
            { class: "attempt-item" },
            icon(attempt.passed ? "check-circle" : "alert"),
            h(
              "span",
              { class: "attempt-copy" },
              h("span", { class: "attempt-kind", text: kind }),
              h("span", {
                class: "attempt-exercise",
                text: item ? pick(item.title) : attempt.exerciseId ?? attempt.challengeId,
              })
            ),
            h("strong", { text: `${Math.round(attempt.score ?? 0)}%` }),
            h("time", {
              text: formatRelative(attempt.at),
              datetime: new Date(attempt.at).toISOString(),
            })
          );
        })
      )
    : h("p", { class: "small muted", text: t("progress.noAttempts") });

  return h(
    "div",
    { class: "view" },
    pageHead({
      kicker: t("progress.kicker"),
      title: t("progress.title"),
      lead: t("progress.lead"),
      actions: h(
        "a",
        { class: "btn btn-sm", href: "#/settings" },
        icon("settings"),
        h("span", { text: t("nav.settings") })
      ),
    }),
    !storageOk
      ? h(
          "div",
          { class: "notice-inline notice-inline--danger", role: "status" },
          icon("alert"),
          h("span", { text: t("progress.storageError") })
        )
      : null,
    h(
      "section",
      { class: "progress-hero" },
      ring(overview.percent, { large: true }),
      h(
        "div",
        { class: "progress-hero-copy" },
        h("h2", { text: t("progress.overall") }),
        h("p", {
          text: `${t("progress.overallValue", { done: overview.done, total: overview.total })} · ${t("progress.availableNote")}`,
        })
      ),
      h(
        "div",
        { class: "stat-grid" },
        stat(t("progress.lessons"), `${overview.lessonsDone}/${overview.lessonsTotal}`),
        stat(t("progress.exercises"), `${overview.exercisesDone}/${overview.exercisesTotal}`),
        stat(t("progress.challenges"), `${overview.challengesDone}/${overview.challengesTotal}`),
        stat(t("progress.attempts"), String(attemptsTotal)),
        stat(t("progress.activeTime"), formatDuration(activeMs)),
        stat(t("progress.streak"), streakLabel(streaks.current))
      )
    ),
    overview.done === 0
      ? h("div", { class: "notice-inline" }, icon("info"), h("span", { text: t("progress.noData") }))
      : null,
    h(
      "div",
      { class: "progress-grid" },
      h(
        "section",
        { class: "card" },
        h("div", { class: "card-head" }, h("h2", { text: t("progress.breakdown") })),
        h("div", { class: "card-body" }, h("div", { class: "breakdown" }, ...breakdown))
      ),
      h(
        "section",
        { class: "card" },
        h("div", { class: "card-head" }, h("h2", { text: t("progress.recent") })),
        h(
          "div",
          { class: "card-body" },
          attemptList,
          h(
            "div",
            { class: "progress-mini-grid" },
            stat(t("progress.hints"), String(hintsUsed)),
            stat(t("progress.drafts"), String(drafts.length)),
            stat(t("progress.bestStreak"), streakLabel(streaks.best))
          ),
          h("p", { class: "small muted", text: t("progress.resetNote") })
        )
      )
    )
  );
}

function streakLabel(days) {
  return t(days === 1 ? "progress.streakDay" : "progress.streakDays", { days });
}

function stat(label, value) {
  return h(
    "div",
    { class: "stat" },
    h("span", { class: "stat-label", text: label }),
    h("span", { class: "stat-value", text: value })
  );
}
