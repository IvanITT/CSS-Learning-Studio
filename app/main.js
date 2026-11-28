import { h, icon } from "./core/dom.js";
import { t, pick, initI18n } from "./i18n/i18n.js";
import { loadPreferences } from "./persistence/preferences.js";
import { initTheme } from "./theme/theme.js";
import { loadContent } from "./content/loader.js";
import { addActiveTime, getProgressMap } from "./persistence/progress.js";
import { createActiveTimeTracker } from "./persistence/active-time.js";
import { flushSave, installAutosaveLifecycle } from "./persistence/autosave.js";
import { getMeta, setMeta } from "./persistence/db.js";
import { createShell } from "./components/shell.js";
import { parseRoute } from "./router.js";
import { errorState } from "./views/helpers.js";
import { renderDashboard } from "./views/dashboard.js";
import { renderCourse } from "./views/course.js";
import { renderModule } from "./views/module.js";
import { renderLesson } from "./views/lesson.js";
import { renderExercises } from "./views/exercises.js";
import { renderExercise } from "./views/exercise.js";
import { renderChallenges } from "./views/challenges.js";
import { renderChallenge } from "./views/challenge.js";
import { renderSearch } from "./views/search.js";
import { renderReference } from "./views/reference.js";
import { renderReferenceEntry } from "./views/reference-entry.js";
import { renderProgress } from "./views/progress.js";
import { renderSettings } from "./views/settings.js";
import { renderNotFound } from "./views/notfound.js";

const app = document.getElementById("app");
const skipLink = document.querySelector(".skip-link");
skipLink?.addEventListener("click", (event) => {
  event.preventDefault();
  const main = document.getElementById("view");
  main?.focus();
  main?.scrollIntoView({ block: "start" });
});
const preferences = loadPreferences();
initI18n(preferences.lang);
initTheme();
installAutosaveLifecycle();
const activeTime = createActiveTimeTracker({
  save: ({ kind, refId, deltaMs }) => addActiveTime(kind, refId, deltaMs),
});
activeTime.start();

let content = null;
let shell = null;
let progressMap = {};
let renderToken = 0;
let listenersInstalled = false;

boot().catch((error) => {
  console.error(error);
  showFatal(error);
});

async function boot() {
  try {
    content = await loadContent();
  } catch (error) {
    showFatal(error);
    return;
  }

  try {
    progressMap = await getProgressMap();
  } catch {
    progressMap = {};
  }

  await restoreLastRoute();
  const route = parseRoute();

  shell = createShell({ content, progress: progressMap, route });
  app.classList.remove("is-booting");
  app.replaceChildren(shell.element);

  await renderRoute(route);

  if (!listenersInstalled) {
    window.addEventListener("hashchange", onHashChange);
    window.addEventListener("cssls:progresschange", onProgressChange);
    window.addEventListener("cssls:langchange", onLanguageChange);
    listenersInstalled = true;
  }
}

async function restoreLastRoute() {
  const hash = window.location.hash;
  if (hash && hash !== "#" && hash !== "#/") return;

  try {
    const last = await getMeta("lastRoute");
    if (last && last.startsWith("#/") && last !== "#/" && last !== "#") {
      history.replaceState(null, "", last);
    }
  } catch {
    // No stored route; stay on the dashboard.
  }
}

async function renderRoute(route) {
  if (!shell) return;
  const token = ++renderToken;
  shell.setActiveRoute(route);
  activeTime.setTarget(targetForRoute(route));

  let view;
  try {
    view = await renderView(route);
  } catch (error) {
    console.error(error);
    view = h(
      "div",
      { class: "view" },
      errorState({
        title: t("error.title"),
        body: t("error.body"),
        action: h(
          "button",
          {
            type: "button",
            class: "btn btn-primary",
            onclick: () => window.location.reload(),
          },
          h("span", { text: t("error.retry") })
        ),
      })
    );
  }

  if (token !== renderToken) return;

  const previous = shell.main.firstElementChild;
  if (previous?.__cleanup) {
    try {
      previous.__cleanup();
    } catch {
      // Cleanup is best effort.
    }
  }

  shell.main.replaceChildren(view);
  window.scrollTo({ top: 0, left: 0, behavior: "instant" });

  const heading = view.querySelector("h1") ?? shell.main;
  heading.setAttribute("tabindex", "-1");
  heading.focus({ preventScroll: true });

  document.title = `${titleFor(route)} · CSS Learning Studio`;

  if (route.name !== "notfound") {
    try {
      await setMeta("lastRoute", route.hash || "#/");
    } catch {
      // Route restoration is optional when storage is unavailable.
    }
  }
}

async function renderView(route) {
  switch (route.name) {
    case "dashboard":
      return renderDashboard({ content });
    case "course":
      return renderCourse({ content });
    case "module":
      return renderModule({ content, moduleId: route.params.moduleId });
    case "lesson":
      return renderLesson({ content, lessonId: route.params.lessonId });
    case "exercises":
      return renderExercises({ content });
    case "exercise":
      return renderExercise({ content, exerciseId: route.params.exerciseId });
    case "challenges":
      return renderChallenges({ content });
    case "challenge":
      return renderChallenge({ content, challengeId: route.params.challengeId });
    case "search":
      return renderSearch({ content, query: route.query });
    case "reference":
      return renderReference({ content, query: route.query });
    case "referenceEntry":
      return renderReferenceEntry({ content, referenceId: route.params.referenceId });
    case "progress":
      return renderProgress({ content });
    case "settings":
      return renderSettings();
    default:
      return renderNotFound({ path: route.params.path });
  }
}

async function onHashChange() {
  if (!shell) return;
  await flushSave();
  await renderRoute(parseRoute());
}

async function onProgressChange() {
  if (!shell) return;
  try {
    progressMap = await getProgressMap();
    shell.setProgress(progressMap);
  } catch {
    // Keep the last known progress if storage is temporarily unavailable.
  }
}

async function onLanguageChange() {
  if (!shell) return;
  await flushSave();
  const route = parseRoute();

  shell.destroy();
  shell = createShell({ content, progress: progressMap, route });
  app.replaceChildren(shell.element);
  await renderRoute(route);
}

function targetForRoute(route) {
  if (route.name === "lesson") return { kind: "lesson", id: route.params.lessonId };
  if (route.name === "exercise") return { kind: "exercise", id: route.params.exerciseId };
  if (route.name === "challenge") return { kind: "challenge", id: route.params.challengeId };
  return null;
}

function titleFor(route) {
  switch (route.name) {
    case "dashboard":
      return t("nav.dashboard");
    case "course":
      return t("course.title");
    case "module": {
      const module = content?.getModule(route.params.moduleId);
      return module ? pick(module.title) : t("module.notFound");
    }
    case "lesson": {
      const lesson = content?.getLesson(route.params.lessonId);
      return lesson ? pick(lesson.title) : t("lesson.notFoundTitle");
    }
    case "exercises":
      return t("exercises.title");
    case "exercise": {
      const exercise = content?.getExercise(route.params.exerciseId);
      return exercise ? pick(exercise.title) : t("exercise.notFoundTitle");
    }
    case "challenges":
      return t("challenges.title");
    case "challenge": {
      const challenge = content?.getChallenge(route.params.challengeId);
      return challenge ? pick(challenge.title) : t("challenge.notFoundTitle");
    }
    case "search":
      return t("search.title");
    case "reference":
      return t("reference.title");
    case "referenceEntry": {
      const entry = content?.getReference(route.params.referenceId);
      return entry ? entry.name : t("reference.notFound");
    }
    case "progress":
      return t("progress.title");
    case "settings":
      return t("settings.title");
    default:
      return t("notFound.title");
  }
}

function showFatal(error) {
  app.classList.remove("is-booting");
  app.replaceChildren(
    h(
      "div",
      { class: "view" },
      h(
        "div",
        { class: "empty-state", role: "alert" },
        icon("alert"),
        h("h1", { text: t("error.title") }),
        h("p", { text: t("error.body") }),
        h(
          "button",
          {
            type: "button",
            class: "btn btn-primary",
            onclick: () => window.location.reload(),
          },
          icon("reset"),
          h("span", { text: t("error.retry") })
        ),
        h("code", { class: "small muted", text: String(error?.message ?? error) })
      )
    )
  );
}
