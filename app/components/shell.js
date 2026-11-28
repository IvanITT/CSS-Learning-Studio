import { h, icon } from "../core/dom.js";
import { t, pick, getLang, setLang } from "../i18n/i18n.js";
import {
  getPreferences,
  updatePreferences,
} from "../persistence/preferences.js";
import { getSaveState } from "../persistence/autosave.js";
import { toggleTheme, getResolvedTheme } from "../theme/theme.js";
import { computeOverview, isComplete, lessonIsUnlocked, lessonsById } from "../core/progress-calc.js";
import { ring } from "./progress.js";
import { openSearchPalette } from "./search-palette.js";

const ROUTE_GROUPS = {
  dashboard: "dashboard",
  course: "course",
  module: "course",
  lesson: "course",
  exercises: "exercises",
  exercise: "exercises",
  challenges: "challenges",
  challenge: "challenges",
  reference: "reference",
  referenceEntry: "reference",
  search: "search",
  progress: "progress",
  settings: "settings",
};

export function createShell({ content, progress, route }) {
  const app = document.getElementById("app");
  let progressMap = progress ?? {};
  let activeRoute = route ?? { name: "dashboard", params: {} };

  const saveLabel = h("span", { class: "save-label", text: t("shell.saveIdle") });
  const saveStatus = h(
    "span",
    {
      class: "save-status",
      dataset: { state: "idle" },
      role: "status",
      "aria-live": "polite",
    },
    h("span", { class: "save-dot", "aria-hidden": "true" }),
    saveLabel
  );

  const languageButton = h(
    "button",
    {
      type: "button",
      class: "btn-icon",
      "aria-label": t("shell.langToggle"),
      title: t("shell.langToggle"),
    },
    h("span", {
      class: "language-code",
      text: getLang().toUpperCase(),
      "aria-hidden": "true",
    })
  );

  const themeButton = h("button", {
    type: "button",
    class: "btn-icon",
    "aria-label": t("shell.themeToggle"),
    title: t("shell.themeToggle"),
  });

  const searchButton = h(
    "button",
    {
      type: "button",
      class: "btn-icon",
      "aria-label": t("search.open"),
      title: t("search.open"),
    },
    icon("search")
  );

  const settingsLink = h(
    "a",
    {
      class: "btn-icon",
      href: "#/settings",
      "aria-label": t("shell.settings"),
      title: t("shell.settings"),
    },
    icon("settings")
  );

  const sidebarToggle = h(
    "button",
    {
      type: "button",
      class: "btn-icon",
      "aria-label": t("nav.openMenu"),
      "aria-controls": "sidebar",
      "aria-expanded": "false",
    },
    icon("menu")
  );

  const navItems = [
    { nav: "dashboard", href: "#/", icon: "home", label: t("nav.dashboard") },
    { nav: "course", href: "#/course", icon: "book", label: t("nav.course") },
    { nav: "exercises", href: "#/exercises", icon: "code", label: t("nav.exercises") },
    { nav: "challenges", href: "#/challenges", icon: "target", label: t("nav.challenges") },
    { nav: "reference", href: "#/reference", icon: "book", label: t("nav.reference") },
    { nav: "search", href: "#/search", icon: "search", label: t("nav.search") },
    { nav: "progress", href: "#/progress", icon: "chart", label: t("nav.progress") },
  ];

  const topnav = h(
    "nav",
    { class: "topnav", "aria-label": t("nav.primary") },
    ...navItems.map((item) =>
      h(
        "a",
        {
          class: "topnav-link",
          href: item.href,
          dataset: { nav: item.nav },
          "aria-label": item.label,
          title: item.label,
        },
        icon(item.icon),
        h("span", { text: item.label })
      )
    )
  );

  const header = h(
    "header",
    { class: "topbar" },
    h(
      "div",
      { class: "topbar-inner" },
      sidebarToggle,
      h(
        "a",
        { class: "brand", href: "#/" },
        h("span", { class: "brand-mark", "aria-hidden": "true" }, icon("mark")),
        h(
          "span",
          { class: "brand-text" },
          h("strong", { text: "CSS" }),
          h("span", { text: t("shell.tagline") })
        )
      ),
      topnav,
      h(
        "div",
        { class: "topbar-actions" },
        searchButton,
        saveStatus,
        h("span", { class: "topbar-divider", "aria-hidden": "true" }),
        languageButton,
        themeButton,
        settingsLink
      )
    )
  );

  const sidebar = h("aside", { class: "sidebar", id: "sidebar" });
  const main = h("main", { class: "workspace", id: "view", tabindex: "-1" });
  const scrim = h("div", { class: "scrim", hidden: true });
  const body = h("div", { class: "shell-body" }, scrim, sidebar, main);
  const element = h("div", { class: "shell-chrome" }, header, body);

  function overview() {
    return computeOverview({
      lessonIds: content.lessons.map((lesson) => lesson.id),
      exerciseIds: content.exercises.map((exercise) => exercise.id),
      progress: progressMap,
    });
  }

  function groupActive(group) {
    return (ROUTE_GROUPS[activeRoute.name] ?? activeRoute.name) === group;
  }

  function renderTopnav() {
    for (const link of topnav.querySelectorAll(".topnav-link")) {
      const group = link.dataset.nav;
      if (groupActive(group)) link.setAttribute("aria-current", "page");
      else link.removeAttribute("aria-current");
    }
  }

  function renderSidebar() {
    const stats = overview();
    const lessonMap = lessonsById(content.lessons);
    const moduleTree = content.modules.map((module) => {
      const lessons = content.getModuleLessons(module.id);
      const moduleLessonsDone = lessons.filter((lesson) =>
        isComplete(progressMap, "lesson", lesson.id)
      ).length;

      const lessonItems = [];
      for (const lesson of lessons) {
        const complete = isComplete(progressMap, "lesson", lesson.id);
        const unlocked = lessonIsUnlocked(lesson, lessonMap, progressMap);
        const current =
          activeRoute.name === "lesson" && activeRoute.params.lessonId === lesson.id;
        const lessonLink = h(
          "a",
          {
            class: `lesson-link${complete ? " is-complete" : ""}${unlocked ? "" : " is-locked"}`,
            href: `#/lesson/${lesson.id}`,
            title: unlocked ? undefined : t("course.locked"),
            "aria-current": current ? "page" : null,
          },
          h(
            "span",
            {
              class: `lesson-link-state${complete ? "" : " lesson-link-state--empty"}`,
              "aria-hidden": "true",
            },
            complete ? icon("check") : unlocked ? null : icon("lock")
          ),
          h("span", { class: "lesson-link-text", text: pick(lesson.title) }),
          h("span", {
            class: "lesson-link-time",
            text: t("common.minutes", { n: lesson.estimatedMinutes }),
          })
        );
        lessonItems.push(lessonLink);

        for (const exercise of content.getLessonExercises(lesson.id)) {
          const exerciseDone = isComplete(progressMap, "exercise", exercise.id);
          const exerciseCurrent =
            activeRoute.name === "exercise" &&
            activeRoute.params.exerciseId === exercise.id;
          lessonItems.push(
            h(
              "a",
              {
                class: `lesson-link is-exercise${exerciseDone ? " is-complete" : ""}`,
                href: `#/exercise/${exercise.id}`,
                title: pick(exercise.title),
                "aria-current": exerciseCurrent ? "page" : null,
              },
              h(
                "span",
                { class: "lesson-link-state", "aria-hidden": "true" },
                exerciseDone ? icon("check") : icon("code")
              ),
              h("span", { class: "lesson-link-text", text: pick(exercise.title) })
            )
          );
        }
      }

      return h(
        "div",
        { class: "module-tree-item" },
        h(
          "a",
          {
            class: "module-tree-head",
            href: `#/course/${module.id}`,
            title: pick(module.title),
          },
          h("span", {
            class: "module-tree-num",
            text: String(module.order ?? 1).padStart(2, "0"),
          }),
          h("span", { class: "module-tree-name", text: pick(module.title) }),
          h("span", {
            class: "module-tree-count",
            text: `${moduleLessonsDone}/${lessons.length}`,
          })
        ),
        h("div", { class: "module-tree-lessons" }, ...lessonItems)
      );
    });

    const navLink = (name, href, iconName, label) => {
      const active = activeRoute.name === name;
      return h(
        "a",
        {
          class: "sidebar-link",
          href,
          "aria-current": active ? "page" : null,
        },
        icon(iconName),
        h("span", { text: label })
      );
    };

    sidebar.replaceChildren(
      h(
        "div",
        { class: "sidebar-head" },
        h("h2", { class: "sidebar-title", text: t("shell.sidebarTitle") }),
        h(
          "button",
          {
            type: "button",
            class: "btn-icon sidebar-close",
            "aria-label": t("nav.closeMenu"),
          },
          icon("close")
        )
      ),
      h(
        "section",
        { class: "sidebar-progress", "aria-label": t("shell.progressTitle") },
        h(
          "div",
          { class: "sidebar-progress-row" },
          ring(stats.percent),
          h(
            "div",
            { class: "sidebar-progress-text" },
            h("strong", { text: t("shell.progressTitle") }),
            h("span", {
              text: t("shell.progressSummary", {
                lessonsDone: stats.lessonsDone,
                lessonsTotal: stats.lessonsTotal,
                exercisesDone: stats.exercisesDone,
                exercisesTotal: stats.exercisesTotal,
              }),
            })
          )
        )
      ),
      h(
        "section",
        { class: "sidebar-section" },
        h("h2", { class: "sidebar-title", text: t("shell.courseTitle") }),
        h("div", { class: "module-tree" }, ...moduleTree)
      ),
      h(
        "nav",
        { class: "sidebar-nav", "aria-label": t("nav.primary") },
        navLink("exercises", "#/exercises", "code", t("nav.exercises")),
        navLink("challenges", "#/challenges", "target", t("nav.challenges")),
        navLink("reference", "#/reference", "book", t("nav.reference")),
        navLink("search", "#/search", "search", t("nav.search")),
        navLink("progress", "#/progress", "chart", t("nav.progress")),
        navLink("settings", "#/settings", "settings", t("nav.settings"))
      ),
      h(
        "div",
        { class: "sidebar-footer" },
        h("strong", { text: t("shell.phase") }),
        h("br"),
        h("span", { text: t("shell.phaseNote") })
      )
    );

    const closeButton = sidebar.querySelector(".sidebar-close");
    closeButton?.addEventListener("click", closeSidebar);
  }

  function setProgress(nextProgress) {
    progressMap = nextProgress ?? {};
    renderSidebar();
  }

  function setActiveRoute(nextRoute) {
    activeRoute = nextRoute;
    app.dataset.route = nextRoute.name;
    renderTopnav();
    renderSidebar();
  }

  function setSaveStatus(state) {
    const labels = {
      idle: "shell.saveIdle",
      saving: "shell.saveSaving",
      saved: "shell.saveSaved",
      error: "shell.saveError",
    };
    saveStatus.dataset.state = state;
    saveLabel.textContent = t(labels[state] ?? "shell.saveIdle");
    saveStatus.title =
      state === "error" ? t("toast.storageError") : t("shell.saveSaved");
  }

  function updateThemeButton() {
    themeButton.replaceChildren(icon(getResolvedTheme() === "dark" ? "sun" : "moon"));
  }

  function isMobile() {
    return window.matchMedia("(max-width: 1024px)").matches;
  }

  function openSidebar() {
    document.body.classList.add("sidebar-open");
    scrim.hidden = false;
    sidebarToggle.setAttribute("aria-expanded", "true");
    sidebarToggle.setAttribute("aria-label", t("nav.closeMenu"));
    requestAnimationFrame(() => sidebar.querySelector(".sidebar-close")?.focus());
  }

  function closeSidebar() {
    const wasOpen = document.body.classList.contains("sidebar-open");
    document.body.classList.remove("sidebar-open");
    scrim.hidden = true;
    sidebarToggle.setAttribute("aria-expanded", "false");
    sidebarToggle.setAttribute("aria-label", t("nav.openMenu"));
    if (wasOpen) sidebarToggle.focus({ preventScroll: true });
  }

  function toggleSidebar() {
    if (isMobile()) {
      if (document.body.classList.contains("sidebar-open")) closeSidebar();
      else openSidebar();
      return;
    }

    const collapsed = app.classList.toggle("sidebar-collapsed");
    updatePreferences({ sidebar: collapsed ? "collapsed" : "expanded" });
    sidebarToggle.setAttribute("aria-expanded", collapsed ? "false" : "true");
  }

  const onSaveEvent = (event) => setSaveStatus(event.detail?.state ?? "idle");
  const onThemeEvent = () => updateThemeButton();
  const onKeydown = (event) => {
    if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "k") {
      event.preventDefault();
      openSearchPalette({ content });
      return;
    }
    if (event.key === "Escape") closeSidebar();
  };
  const onResize = () => {
    if (!isMobile()) closeSidebar();
  };
  const onSidebarClick = (event) => {
    const link = event.target.closest("a");
    if (link && isMobile()) closeSidebar();
  };

  sidebarToggle.addEventListener("click", toggleSidebar);
  scrim.addEventListener("click", closeSidebar);
  languageButton.addEventListener("click", () => {
    const next = getLang() === "es" ? "en" : "es";
    updatePreferences({ lang: next });
    setLang(next);
  });
  themeButton.addEventListener("click", toggleTheme);
  searchButton.addEventListener("click", () => openSearchPalette({ content }));

  window.addEventListener("cssls:savestatus", onSaveEvent);
  window.addEventListener("cssls:themeapplied", onThemeEvent);
  window.addEventListener("keydown", onKeydown);
  window.addEventListener("resize", onResize);
  sidebar.addEventListener("click", onSidebarClick);

  const prefs = getPreferences();
  if (prefs.sidebar === "collapsed") app.classList.add("sidebar-collapsed");
  sidebarToggle.setAttribute(
    "aria-expanded",
    prefs.sidebar === "collapsed" ? "false" : "true"
  );

  updateThemeButton();
  const initialSave = getSaveState();
  setSaveStatus(initialSave.state);
  renderTopnav();
  renderSidebar();
  app.dataset.route = activeRoute.name;

  return {
    element,
    main,
    setProgress,
    setActiveRoute,
    setSaveStatus,
    openSidebar,
    closeSidebar,
    updateThemeButton,
    refreshSidebar: renderSidebar,
    destroy() {
      document.querySelector(".search-palette")?.close();
      window.removeEventListener("cssls:savestatus", onSaveEvent);
      window.removeEventListener("cssls:themeapplied", onThemeEvent);
      window.removeEventListener("keydown", onKeydown);
      window.removeEventListener("resize", onResize);
      document.body.classList.remove("sidebar-open");
      app.classList.remove("sidebar-collapsed");
    },
  };
}
