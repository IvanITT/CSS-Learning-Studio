import { h, icon, renderText, renderInline, debounce } from "../core/dom.js";
import { getRelatedEntries } from "../content/related.js";
import { relatedList } from "../components/related.js";
import { t, pick, getLang } from "../i18n/i18n.js";
import {
  getProgressMap,
  markLessonComplete,
  saveLessonReading,
  lessonProgressId,
} from "../persistence/progress.js";
import { lessonIsUnlocked } from "../core/progress-calc.js";
import { toast } from "../components/toast.js";
import { codeBlock } from "../components/code-block.js";
import { progressBar } from "../components/progress.js";
import { buildPreviewDocument } from "../simulator/sanitize.js";
import { breadcrumb, difficultyBadge, emptyState } from "./helpers.js";

export async function renderLesson({ content, lessonId }) {
  const lesson = content.getLesson(lessonId);
  const module = lesson ? content.getModule(lesson.moduleId) : null;

  if (!lesson || !module) {
    return h(
      "div",
      { class: "view" },
      breadcrumb([{ label: t("nav.course"), href: "#/course" }, { label: t("lesson.notFoundTitle") }]),
      emptyState({
        iconName: "book",
        title: t("lesson.notFoundTitle"),
        body: t("lesson.notFoundBody"),
        action: h("a", { class: "btn btn-primary", href: "#/course", text: t("lesson.backToCourse") }),
      })
    );
  }

  let progress = {};
  try {
    progress = await getProgressMap();
  } catch {
    progress = {};
  }
  let record = progress[lessonProgressId(lesson.id)] ?? null;
  const lessonMap = new Map(content.lessons.map((item) => [item.id, item]));

  let completed = record?.status === "completed";
  const exercises = content.getLessonExercises(lesson.id);
  const neighbors = content.getNeighbors(lesson.id);
  const prerequisiteLessons = (lesson.prerequisites ?? [])
    .map((id) => content.getLesson(id))
    .filter(Boolean);
  const unmetPrerequisites = prerequisiteLessons.filter(
    (prerequisite) => !progress[lessonProgressId(prerequisite.id)] ||
      progress[lessonProgressId(prerequisite.id)].status !== "completed"
  );
  const unlocked = unmetPrerequisites.length === 0;
  const nextLocked = Boolean(
    neighbors.next && !lessonIsUnlocked(neighbors.next, lessonMap, progress)
  );

  const headerStatus = h("span", {
    class: `badge ${completed ? "badge-ok" : ""}`.trim(),
    text: completed ? t("lesson.completedBadge") : t("common.notStarted"),
  });

  const header = h(
    "header",
    { class: "lesson-header" },
    breadcrumb([
      { label: t("nav.course"), href: "#/course" },
      { label: pick(module.title), href: "#/course" },
      { label: pick(lesson.title) },
    ]),
    h("div", { class: "page-kicker", text: t("lesson.kicker", { n: lesson.order ?? 1 }) }),
    h("h1", { text: pick(lesson.title) }),
    h("p", { class: "lesson-dek", text: pick(lesson.dek) }),
    h(
      "div",
      { class: "lesson-meta" },
      h("span", {}, icon("book"), t("lesson.minutes", { n: lesson.estimatedMinutes })),
      h("span", {}, icon("layers"), t("course.moduleLabel", { n: module.order ?? 1 })),
      difficultyBadge(module.level),
      exercises.length
        ? h("span", {}, icon("code"), t("course.exercisesCount", { count: exercises.length }))
        : null,
      !unlocked
        ? h("span", { class: "badge badge-warn" }, icon("lock"), t("course.locked"))
        : null,
      headerStatus
    )
  );

  const prerequisiteNotice = unmetPrerequisites.length
    ? h(
        "div",
        { class: "callout callout-warning", role: "note" },
        h("span", { class: "callout-icon", "aria-hidden": "true" }, icon("lock")),
        h(
          "div",
          { class: "callout-body" },
          h("p", { class: "callout-title", text: t("lesson.prereqWarningTitle") }),
          h("div", { class: "small" }, renderText(t("lesson.prereqWarningBody"))),
          h(
            "ul",
            { class: "prereq-list" },
            ...unmetPrerequisites.map((prerequisite) =>
              h(
                "li",
                {},
                h(
                  "a",
                  { href: `#/lesson/${prerequisite.id}` },
                  icon("book"),
                  h("span", { text: pick(prerequisite.title) })
                )
              )
            )
          )
        )
      )
    : null;

  let readingValue = completed ? 100 : Math.min(99, Math.max(0, record?.readingPercent ?? 0));
  let floorReading = readingValue;
  const readingTrack = progressBar(readingValue, { label: t("lesson.readingProgress") });
  const readingRailTrack = progressBar(readingValue, { label: t("lesson.readingProgress") });
  const readingLabel = h("span", {
    class: "small muted",
    text: completed
      ? t("lesson.completedReading")
      : t("lesson.readingPercent", { percent: readingValue }),
  });
  const stickyReading = h("div", { class: "lesson-reading" }, readingTrack);

  const objectives = h(
    "section",
    { class: "objectives", "aria-labelledby": "objectives-title" },
    h("h2", { id: "objectives-title" }, icon("target"), t("lesson.objectives")),
    h(
      "ul",
      {},
      ...(lesson.objectives ?? []).map((objective) => h("li", { text: pick(objective) }))
    )
  );

  const body = h("div", { class: "lesson-body" });
  let sectionIndex = 0;
  for (const section of lesson.sections ?? []) {
    const element = renderSection(section, {
      lesson,
      index: sectionIndex,
      exercises,
    });
    if (element) body.append(element);
    sectionIndex += 1;
  }

  const practice = exercises.length
    ? h(
        "section",
        { class: "practice-card", "aria-labelledby": "practice-title" },
        h("div", { class: "practice-icon", "aria-hidden": "true" }, icon("code")),
        h(
          "div",
          { class: "practice-copy" },
          h("h2", { id: "practice-title", text: t("lesson.practice") }),
          h("p", { text: t("lesson.practiceNote") })
        ),
        h(
          "div",
          { class: "practice-actions" },
          ...exercises.map((exercise) =>
            h(
              "a",
              { class: "btn btn-primary", href: `#/exercise/${exercise.id}` },
              h("span", { text: pick(exercise.title) }),
              icon("arrow-right")
            )
          )
        )
      )
    : null;

  const footNav = h(
    "div",
    { class: "lesson-foot-nav" },
    neighbors.previous
      ? h(
          "a",
          { class: "btn", href: `#/lesson/${neighbors.previous.id}` },
          icon("arrow-left"),
          h("span", { text: t("lesson.prev") })
        )
      : h("a", { class: "btn", href: "#/course" }, icon("book"), h("span", { text: t("lesson.backToCourse") })),
    neighbors.next
      ? h(
          "a",
          {
            class: "btn",
            href: `#/lesson/${neighbors.next.id}`,
            title: nextLocked ? t("lesson.nextLocked") : undefined,
          },
          nextLocked ? icon("lock") : null,
          h("span", { text: t("lesson.next") }),
          icon("arrow-right")
        )
      : exercises[0]
        ? h(
            "a",
            { class: "btn btn-primary", href: `#/exercise/${exercises[0].id}` },
            h("span", { text: t("lesson.openExercise") }),
            icon("arrow-right")
          )
        : null
  );

  const completionHost = h("div", {});
  const rail = h(
    "aside",
    { class: "lesson-rail", "aria-label": t("lesson.rail") },
    completionHost,
    h(
      "div",
      { class: "rail-card" },
      h("h2", { text: t("lesson.railReading") }),
      readingRailTrack,
      h("p", { class: "small muted" }, readingLabel)
    ),
    h(
      "div",
      { class: "rail-card" },
      h("h2", { text: t("lesson.prereqTitle") }),
      prerequisiteLessons.length
        ? h(
            "ul",
            { class: "rail-list" },
            ...prerequisiteLessons.map((prerequisite) => {
              const met =
                progress[lessonProgressId(prerequisite.id)]?.status === "completed";
              return h(
                "li",
                {},
                h(
                  "a",
                  { href: `#/lesson/${prerequisite.id}` },
                  icon(met ? "check-circle" : "lock"),
                  h("span", { text: pick(prerequisite.title) }),
                  h("span", {
                    class: `badge ${met ? "badge-ok" : ""}`.trim(),
                    text: met ? t("lesson.prereqMet") : t("lesson.prereqPending"),
                  })
                )
              );
            })
          )
        : h("p", { class: "small muted", text: t("lesson.noPrereq") })
    ),
    exercises.length
      ? h(
          "div",
          { class: "rail-card" },
          h("h2", { text: t("lesson.railExercise") }),
          h(
            "ul",
            { class: "rail-list" },
            ...exercises.map((exercise) =>
              h(
                "li",
                {},
                h(
                  "a",
                  { href: `#/exercise/${exercise.id}` },
                  icon("code"),
                  h("span", { text: pick(exercise.title) })
                )
              )
            )
          )
        )
      : null,
    h(
      "div",
      { class: "rail-card" },
      h("h2", { text: t("course.summary") }),
      h("p", { class: "small muted", text: pick(module.summary) }),
      h("a", { class: "small", href: "#/course", text: t("lesson.backToCourse") })
    ),
    h(
      "div",
      { class: "rail-card" },
      h("h2", { text: t("lesson.railRelated") }),
      lesson.relatedLessonIds?.length
        ? h(
            "ul",
            { class: "rail-list" },
            ...lesson.relatedLessonIds.map((id) => {
              const related = content.getLesson(id);
              return related
                ? h(
                    "li",
                    {},
                    h("a", { href: `#/lesson/${related.id}` }, icon("book"), h("span", { text: pick(related.title) }))
                  )
                : null;
            })
          )
        : h("p", { class: "small muted", text: t("lesson.railRelatedEmpty") })
    ),
    h(
      "div",
      { class: "rail-card related-card" },
      h("h2", { text: t("search.related") }),
      relatedList(getRelatedEntries(content, lesson, "lesson", 5))
    )
  );

  function renderCompletion() {
    if (completed) {
      completionHost.replaceChildren(
        h(
          "div",
          { class: "rail-card completion-card" },
          h("h2", { text: t("lesson.completed") }),
          h("p", { text: t("lesson.completedNote") }),
          h("span", { class: "badge badge-ok", text: t("lesson.completedBadge") })
        )
      );
      headerStatus.textContent = t("lesson.completedBadge");
      headerStatus.className = "badge badge-ok";
      return;
    }

    const button = h(
      "button",
      { type: "button", class: "btn btn-primary" },
      icon("check"),
      h("span", { text: t("lesson.complete") })
    );
    button.addEventListener("click", async () => {
      button.disabled = true;
      try {
        await markLessonComplete(lesson);
        completed = true;
        paintReading(100);
        readingLabel.textContent = t("lesson.completedReading");
        renderCompletion();
        window.dispatchEvent(new CustomEvent("cssls:progresschange"));
        toast(t("toast.lessonDone"), { tone: "ok" });
      } catch {
        button.disabled = false;
        toast(t("toast.storageError"), { tone: "error" });
      }
    });

    completionHost.replaceChildren(
      h(
        "div",
        { class: "rail-card completion-card" },
        h("h2", { text: t("lesson.railStatus") }),
        h("p", { text: t("lesson.completedNote") }),
        button
      )
    );
  }

  renderCompletion();

  const article = h(
    "article",
    { class: "lesson-article" },
    stickyReading,
    header,
    prerequisiteNotice,
    objectives,
    body,
    practice,
    footNav
  );

  const view = h(
    "div",
    { class: "view" },
    h(
      "div",
      { class: "lesson-layout" },
      article,
      rail
    )
  );

  const readingController = new AbortController();
  let lastPersisted = readingValue;
  let scrollScheduled = false;

  const persistReading = debounce(async (percent) => {
    if (completed) return;
    try {
      await saveLessonReading(lesson, percent);
    } catch {
      // Reading progress is best effort; completion remains available.
    }
  }, 700);

  function paintReading(percent) {
    const next = completed
      ? 100
      : Math.min(99, Math.max(floorReading, Math.round(percent)));
    readingValue = next;
    floorReading = Math.max(floorReading, next);
    for (const track of [readingTrack, readingRailTrack]) {
      track.setAttribute("aria-valuenow", String(readingValue));
      track.style.setProperty("--p", String(readingValue));
    }
    readingLabel.textContent = completed
      ? t("lesson.completedReading")
      : t("lesson.readingPercent", { percent: readingValue });
  }

  function updateReading() {
    if (completed) {
      paintReading(100);
      return;
    }
    const rect = article.getBoundingClientRect();
    const top = rect.top + window.scrollY;
    const start = top;
    const end = top + rect.height - window.innerHeight;
    const percent = end <= start ? 100 : ((window.scrollY - start) / (end - start)) * 100;
    paintReading(percent);
    if (Math.abs(readingValue - lastPersisted) >= 2) {
      lastPersisted = readingValue;
      persistReading(readingValue);
    }
  }

  function onScroll() {
    if (scrollScheduled) return;
    scrollScheduled = true;
    requestAnimationFrame(() => {
      scrollScheduled = false;
      updateReading();
    });
  }

  window.addEventListener("scroll", onScroll, {
    passive: true,
    signal: readingController.signal,
  });
  window.addEventListener("resize", onScroll, {
    passive: true,
    signal: readingController.signal,
  });

  requestAnimationFrame(updateReading);

  view.__cleanup = () => {
    readingController.abort();
    persistReading.flush?.(readingValue);
  };

  return view;
}

function renderSection(section, { lesson, index, exercises }) {
  switch (section.type) {
    case "text":
      return h("div", { class: "lesson-text" }, renderText(pick(section.body)));

    case "steps":
      return h(
        "section",
        { class: "lesson-steps" },
        section.title ? h("h2", { text: pick(section.title) }) : null,
        h(
          "ol",
          { class: "steps" },
          ...(section.items ?? []).map((item, index) =>
            h(
              "li",
              { class: "step" },
              h("span", { class: "step-num", text: String(index + 1), "aria-hidden": "true" }),
              h(
                "div",
                { class: "step-body" },
                item.title ? h("h3", { text: pick(item.title) }) : null,
                item.body ? h("div", { class: "step-text" }, renderText(pick(item.body))) : null,
                item.code
                  ? codeBlock({ code: item.code, lang: item.lang ?? "css", copy: false }).element
                  : null
              )
            )
          )
        )
      );

    case "table":
      return h(
        "section",
        { class: "lesson-table-section" },
        section.title ? h("h2", { text: pick(section.title) }) : null,
        h(
          "div",
          { class: "table-wrap" },
          h(
            "table",
            { class: "lesson-table" },
            section.caption ? h("caption", {}, renderInline(pick(section.caption))) : null,
            h(
              "thead",
              {},
              h(
                "tr",
                {},
                ...(section.headers ?? []).map((header) =>
                  h("th", { scope: "col" }, renderInline(pick(header)))
                )
              )
            ),
            h(
              "tbody",
              {},
              ...(section.rows ?? []).map((row) =>
                h(
                  "tr",
                  {},
                  ...row.map((cell, cellIndex) =>
                    cellIndex === 0
                      ? h("th", { scope: "row" }, renderInline(pick(cell)))
                      : h("td", {}, renderInline(pick(cell)))
                  )
                )
              )
            )
          )
        )
      );

    case "code": {
      const block = codeBlock({ code: section.code, lang: section.lang ?? "css" });
      return h(
        "div",
        { class: "lesson-code" },
        block.element,
        section.caption
          ? h("p", { class: "small muted", text: pick(section.caption) })
          : null
      );
    }

    case "demo":
      return buildDemo(section);

    case "figure":
      return h(
        "figure",
        { class: "figure-card" },
        h("img", {
          src: section.src,
          alt: pick(section.alt),
          loading: "lazy",
        }),
        section.caption
          ? h("figcaption", { text: pick(section.caption) })
          : null
      );

    case "callout": {
      const tone = section.tone ?? "note";
      const iconName =
        tone === "tip" ? "lightbulb" : tone === "warning" ? "alert" : tone === "compat" ? "layers" : "info";
      return h(
        "div",
        { class: `callout callout-${tone}` },
        h("span", { class: "callout-icon", "aria-hidden": "true" }, icon(iconName)),
        h(
          "div",
          { class: "callout-body" },
          section.title ? h("p", { class: "callout-title", text: pick(section.title) }) : null,
          h("div", { class: "small" }, renderText(pick(section.body)))
        )
      );
    }

    case "comparison": {
      const column = (data, kind) =>
        h(
          "div",
          { class: `comparison-col ${kind}` },
          h("h3", { text: pick(data.label) }),
          codeBlock({ code: data.code, lang: "css", copy: false }).element,
          data.note ? h("p", { text: pick(data.note) }) : null
        );
      return h(
        "div",
        {},
        section.title ? h("h2", { text: pick(section.title) }) : null,
        h("div", { class: "comparison" }, column(section.bad, "bad"), column(section.good, "good"))
      );
    }

    case "mistakes":
      return h(
        "section",
        {},
        h("h2", { text: t("lesson.mistakes") }),
        h(
          "ul",
          { class: "mistakes" },
          ...(section.items ?? []).map((item) =>
            h(
              "li",
              { class: "mistake" },
              h("strong", { text: pick(item.title) }),
              h("p", { text: pick(item.body) })
            )
          )
        )
      );

    case "check":
      return buildCheck(section, lesson, index);

    case "summary":
      return h(
        "section",
        { class: "summary-box" },
        h("h2", {}, icon("check-circle"), t("lesson.summary")),
        h(
          "ul",
          {},
          ...(section.items ?? []).map((item) => h("li", { text: pick(item) }))
        )
      );

    default:
      return null;
  }
}

function buildDemo(section) {
  const variants = section.variants?.length
    ? section.variants
    : [{ label: { es: "CSS", en: "CSS" }, css: section.css ?? "" }];

  const iframe = h("iframe", {
    title: pick(section.title) || t("lesson.demoTitle"),
    referrerpolicy: "no-referrer",
  });
  iframe.setAttribute("sandbox", "");

  const code = codeBlock({ code: "", lang: "css", copy: true });
  const buttons = [];

  function applyVariant(index) {
    const variant = variants[index];
    iframe.srcdoc = buildPreviewDocument({
      html: section.html,
      css: variant.css,
      lang: getLang(),
    });
    code.setCode(variant.css);
    buttons.forEach((button, buttonIndex) => {
      button.setAttribute("aria-pressed", buttonIndex === index ? "true" : "false");
    });
  }

  const variantBar = h(
    "div",
    { class: "demo-variants" },
    ...variants.map((variant, index) => {
      const button = h("button", {
        type: "button",
        class: "demo-variant",
        "aria-pressed": "false",
        text: pick(variant.label),
      });
      button.addEventListener("click", () => applyVariant(index));
      buttons.push(button);
      return button;
    })
  );

  const element = h(
    "section",
    { class: "demo-card" },
    h(
      "div",
      { class: "demo-head" },
      h("strong", {}, icon("play"), pick(section.title) || t("lesson.demoTitle")),
      variantBar
    ),
    h("div", { class: "demo-stage" }, iframe),
    section.caption ? h("p", { class: "demo-caption", text: pick(section.caption) }) : null,
    h(
      "details",
      { class: "demo-code" },
      h("summary", { text: t("lesson.demoCode") }),
      code.element
    )
  );

  applyVariant(0);
  return element;
}

function buildCheck(section, lesson, index) {
  const name = `check-${lesson.id}-${index}`;
  const feedback = h("div", { class: "check-feedback", role: "status", "aria-live": "polite" });
  const submit = h("button", {
    type: "button",
    class: "btn btn-soft btn-sm",
    text: t("lesson.checkSubmit"),
  });

  const options = h(
    "div",
    { class: "check-options", role: "radiogroup", "aria-label": pick(section.question) },
    ...(section.options ?? []).map((option, optionIndex) => {
      const input = h("input", {
        type: "radio",
        name,
        value: String(optionIndex),
      });
      return h(
        "label",
        { class: "check-option" },
        input,
        h("span", { text: pick(option) })
      );
    })
  );

  submit.addEventListener("click", () => {
    const checked = options.querySelector("input:checked");
    if (!checked) {
      feedback.className = "check-feedback is-bad";
      feedback.textContent = t("lesson.checkSelect");
      return;
    }

    const correct = Number(checked.value) === Number(section.answer);
    feedback.className = `check-feedback ${correct ? "is-ok" : "is-bad"}`;
    feedback.replaceChildren(
      h("strong", {
        text: correct ? `${t("lesson.checkCorrect")}. ` : `${t("lesson.checkIncorrect")}. `,
      }),
      h("span", { text: pick(section.explanation) })
    );
    submit.textContent = t("lesson.checkRetry");
  });

  return h(
    "section",
    { class: "check-card" },
    h("h2", {}, icon("target"), t("lesson.checkTitle")),
    h("p", { class: "check-question", text: pick(section.question) }),
    options,
    submit,
    feedback
  );
}
