import { h, icon } from "../core/dom.js";
import { getRelatedEntries } from "../content/related.js";
import { relatedList } from "../components/related.js";
import { t, pick, getLang, formatTime, formatRelative, formatDate } from "../i18n/i18n.js";
import {
  getProgress,
  getAttempts,
  recordAttempt,
  recordHint,
  markSolutionSeen,
} from "../persistence/progress.js";
import { getDraft, deleteDraft } from "../persistence/drafts.js";
import { queueDraft, flushSave } from "../persistence/autosave.js";
import { getPreferences, updatePreferences } from "../persistence/preferences.js";
import { createEditor } from "../simulator/editor.js";
import { createPreview } from "../simulator/preview.js";
import { createPanelSplit } from "../simulator/split.js";
import { lintCss, countDiagnostics } from "../css/lint.js";
import { createEvaluationContext } from "../evaluator/frame.js";
import { evaluateExercise } from "../evaluator/engine.js";
import { toast } from "../components/toast.js";
import { openDialog } from "../components/dialog.js";
import { codeBlock } from "../components/code-block.js";
import { progressBar } from "../components/progress.js";
import {
  breadcrumb,
  difficultyBadge,
  familyBadge,
  emptyState,
  reasonMessage,
} from "./helpers.js";

export async function renderExercise({ content, exerciseId }) {
  const exercise = content.getExercise(exerciseId);
  if (!exercise) {
    return h(
      "div",
      { class: "view" },
      breadcrumb([{ label: t("exercise.breadcrumb"), href: "#/exercises" }, { label: t("exercise.notFoundTitle") }]),
      emptyState({
        iconName: "code",
        title: t("exercise.notFoundTitle"),
        body: t("exercise.notFoundBody"),
        action: h("a", { class: "btn btn-primary", href: "#/exercises", text: t("exercise.back") }),
      })
    );
  }

  const lesson = content.getLesson(exercise.lessonId);
  const lang = getLang();
  const prefs = getPreferences();

  let record = null;
  let draft = null;
  let attempts = [];
  try {
    record = await getProgress(`exercise:${exercise.id}`);
    draft = await getDraft(exercise.id);
    attempts = await getAttempts(exercise.id, 5);
  } catch {
    record = null;
  }

  let cssValue = draft?.css ?? exercise.css ?? "";
  let htmlValue = draft?.html ?? exercise.html ?? "";
  let completed = record?.status === "completed";
  let hintsRevealed = new Set(record?.hintsRevealed ?? []);
  let solutionSeen = Boolean(record?.solutionSeen);
  let attemptsCount = record?.attempts ?? attempts.length;
  let checking = false;
  let currentTab = "css";

  const savedResult = record
    ? completed
      ? record.bestResult ?? record.lastResult ?? null
      : record.lastResult ?? null
    : null;

  const controller = new AbortController();

  const preview = createPreview({ title: t("exercise.preview"), lang });
  preview.setViewport(prefs.viewport, prefs.viewportCustom);
  const panelSplit = createPanelSplit({
    initial: prefs.panelSplit,
    onChange: (value) => updatePreferences({ panelSplit: value }),
  });

  const cursorLabel = h("span");
  const syntaxLabel = h("span");
  const draftLabel = h("span", { text: t("exercise.noDraft") });
  const charsLabel = h("span");

  const diagnosticsList = h("ul", { class: "diagnostics-list" });
  const diagnosticsPanel = h(
    "div",
    { class: "diagnostics-panel", hidden: true, "aria-label": t("editor.diagnostics") },
    diagnosticsList
  );

  const editorStatus = h(
    "div",
    { class: "editor-status" },
    cursorLabel,
    syntaxLabel,
    h("span", { class: "editor-status-spacer" }),
    draftLabel,
    charsLabel
  );

  function activeEditor() {
    return currentTab === "html" ? htmlEditor : cssEditor;
  }

  function updateCursor() {
    const cursor = activeEditor().getCursor();
    cursorLabel.textContent = t("exercise.lineCol", {
      line: cursor.line,
      col: cursor.column,
    });
    charsLabel.textContent = t("exercise.chars", { n: activeEditor().getValue().length });
  }

  function diagnosticText(diagnostic) {
    const key = `lint.${diagnostic.code}`;
    const translated = t(key, {
      message: diagnostic.message,
      detail: diagnostic.detail ?? "",
      selector: diagnostic.selector ?? "",
    });
    return translated === key ? diagnostic.message : translated;
  }

  function updateDiagnostics(value) {
    const diagnostics = lintCss(value);
    const counts = countDiagnostics(diagnostics);

    if (counts.errors > 0) {
      syntaxLabel.textContent = counts.errors === 1
        ? t("exercise.syntaxErrorOne")
        : t("exercise.syntaxErrors", { count: counts.errors });
      syntaxLabel.className = "status-error";
    } else if (counts.warnings > 0) {
      syntaxLabel.textContent = counts.warnings === 1
        ? t("exercise.syntaxWarningOne")
        : t("exercise.syntaxWarnings", { count: counts.warnings });
      syntaxLabel.className = "status-warn";
    } else {
      syntaxLabel.textContent = t("exercise.syntaxOk");
      syntaxLabel.className = "status-ok";
    }

    if (diagnostics.length === 0) {
      diagnosticsPanel.hidden = true;
      diagnosticsList.replaceChildren();
      return;
    }

    diagnosticsPanel.hidden = false;
    diagnosticsList.replaceChildren(
      ...diagnostics.slice(0, 30).map((diagnostic) => {
        const button = h(
          "button",
          {
            type: "button",
            class: `diagnostic-button ${diagnostic.severity === "error" ? "is-error" : "is-warning"}`,
            title: `${diagnostic.line}:${diagnostic.column}`,
          },
          icon(diagnostic.severity === "error" ? "alert" : "info"),
          h("span", {
            text: `${diagnostic.line}:${diagnostic.column} ${diagnosticText(diagnostic)}`,
          })
        );
        button.addEventListener("click", () => {
          if (currentTab !== "css") selectTab("css");
          cssEditor.setCursor(diagnostic.line, diagnostic.column);
        });
        return h("li", {}, button);
      })
    );
  }

  const cssEditor = createEditor({
    value: cssValue,
    language: "css",
    label: t("exercise.fileCss"),
    onChange(value) {
      cssValue = value;
      queueDraft({
        exerciseId: exercise.id,
        css: value,
        html: exercise.editable?.html === true ? htmlValue : null,
      });
      updateDiagnostics(value);
      updateCursor();
    },
    onCursor: updateCursor,
    onRun: runPreview,
    onSave: saveNow,
    onCheck: checkExercise,
    onFormat: formatCssEditor,
  });

  const htmlEditor = createEditor({
    value: htmlValue,
    language: "html",
    readOnly: !(exercise.editable?.html === true),
    label: t("exercise.fileHtml"),
    onChange(value) {
      htmlValue = value;
      queueDraft({ exerciseId: exercise.id, css: cssValue, html: value });
      updateCursor();
    },
    onCursor: updateCursor,
    onRun: runPreview,
    onSave: saveNow,
    onCheck: checkExercise,
  });

  function formatCssEditor() {
    const result = cssEditor.formatSource();
    if (!result.ok) {
      toast(t("editor.formatError"), { tone: "error" });
      return;
    }
    if (currentTab !== "css") selectTab("css");
    toast(result.changed ? t("editor.formatDone") : t("editor.formatNoChange"), {
      tone: result.changed ? "ok" : "info",
    });
  }

  const cssTab = h(
    "button",
    {
      type: "button",
      class: "editor-tab",
      role: "tab",
      id: "tab-css",
      "aria-selected": "true",
      "aria-controls": "css-editor",
    },
    h("span", { class: "file-dot", "aria-hidden": "true" }),
    t("exercise.fileCss")
  );
  const htmlTab = h(
    "button",
    {
      type: "button",
      class: "editor-tab",
      role: "tab",
      id: "tab-html",
      "aria-selected": "false",
      "aria-controls": "html-editor",
    },
    h("span", { class: "file-dot", "aria-hidden": "true" }),
    t("exercise.fileHtml")
  );
  if (exercise.editable?.html !== true) htmlTab.dataset.readonly = "true";

  cssEditor.element.id = "css-editor";
  cssEditor.element.setAttribute("role", "tabpanel");
  cssEditor.element.setAttribute("aria-labelledby", "tab-css");
  htmlEditor.element.id = "html-editor";
  htmlEditor.element.setAttribute("role", "tabpanel");
  htmlEditor.element.setAttribute("aria-labelledby", "tab-html");
  htmlEditor.element.hidden = true;

  const readonlyNote = h(
    "span",
    { class: "readonly-note", hidden: true },
    icon("lock"),
    t("exercise.htmlFixed")
  );

  function selectTab(tab) {
    currentTab = tab;
    const isCss = tab === "css";
    cssTab.setAttribute("aria-selected", isCss ? "true" : "false");
    htmlTab.setAttribute("aria-selected", isCss ? "false" : "true");
    cssEditor.element.hidden = !isCss;
    htmlEditor.element.hidden = isCss;
    readonlyNote.hidden = isCss || exercise.editable?.html === true;
    updateCursor();
    const editor = isCss ? cssEditor : htmlEditor;
    requestAnimationFrame(() => editor.focus());
  }

  cssTab.addEventListener("click", () => selectTab("css"));
  htmlTab.addEventListener("click", () => selectTab("html"));

  const tabs = h(
    "div",
    { class: "editor-tabs", role: "tablist", "aria-label": t("exercise.editor") },
    cssTab,
    htmlTab
  );
  tabs.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    selectTab(currentTab === "css" ? "html" : "css");
  });

  const searchButton = h(
    "button",
    {
      type: "button",
      class: "panel-tool",
      "aria-label": t("editor.find"),
      title: t("editor.findHint"),
    },
    icon("search")
  );
  const formatButton = h(
    "button",
    {
      type: "button",
      class: "panel-tool",
      "aria-label": t("editor.format"),
      title: t("editor.formatHint"),
    },
    icon("format")
  );

  searchButton.addEventListener("click", () => activeEditor().openSearch(false));
  formatButton.addEventListener("click", formatCssEditor);

  const editorPanel = h(
    "div",
    { class: "editor-panel" },
    h(
      "div",
      { class: "panel-bar" },
      tabs,
      h("span", { class: "panel-bar-spacer" }),
      searchButton,
      formatButton,
      readonlyNote
    ),
    cssEditor.element,
    htmlEditor.element,
    editorStatus,
    diagnosticsPanel
  );

  const viewportOptions = [
    ["fit", t("exercise.viewport.fit")],
    ["desktop", t("exercise.viewport.desktop")],
    ["tablet", t("exercise.viewport.tablet")],
    ["mobile", t("exercise.viewport.mobile")],
    ["custom", t("exercise.viewport.custom")],
  ];
  const viewportSelect = h(
    "select",
    { class: "viewport-select", "aria-label": t("exercise.preview") },
    ...viewportOptions.map(([value, label]) =>
      h("option", { value, text: label, selected: value === prefs.viewport || null })
    )
  );

  const customWidth = h("input", {
    type: "number",
    class: "viewport-input",
    min: "240",
    max: "1920",
    step: "1",
    value: String(prefs.viewportCustom?.width ?? 1024),
    "aria-label": t("exercise.viewportWidth"),
  });
  const customHeight = h("input", {
    type: "number",
    class: "viewport-input",
    min: "320",
    max: "1400",
    step: "1",
    value: String(prefs.viewportCustom?.height ?? 768),
    "aria-label": t("exercise.viewportHeight"),
  });

  const previewSize = h("span", {
    class: "preview-size",
    text: viewportSizeLabel(prefs.viewport, prefs.viewportCustom),
  });
  const previewStatus = h("span", { text: t("exercise.previewIdle") });

  const customRow = h(
    "div",
    {
      class: "preview-custom",
      hidden: prefs.viewport !== "custom",
    },
    h("span", { class: "preview-custom-label", text: t("exercise.viewportWidthShort") }),
    customWidth,
    h("span", { class: "preview-custom-label", text: t("exercise.viewportHeightShort") }),
    customHeight
  );

  function applyViewport(preset) {
    const custom = {
      width: Math.min(1920, Math.max(240, Number(customWidth.value) || 1024)),
      height: Math.min(1400, Math.max(320, Number(customHeight.value) || 768)),
    };
    customWidth.value = String(custom.width);
    customHeight.value = String(custom.height);
    preview.setViewport(preset, custom);
    previewSize.textContent = viewportSizeLabel(preset, custom);
    customRow.hidden = preset !== "custom";
    updatePreferences({ viewport: preset, viewportCustom: custom });
  }

  viewportSelect.addEventListener("change", () => applyViewport(viewportSelect.value));
  for (const input of [customWidth, customHeight]) {
    input.addEventListener("change", () => {
      if (viewportSelect.value === "custom") applyViewport("custom");
    });
    input.addEventListener("keydown", (event) => {
      if (event.key === "Enter") {
        event.preventDefault();
        viewportSelect.value = "custom";
        applyViewport("custom");
      }
    });
  }

  const inspectButton = h(
    "button",
    {
      type: "button",
      class: "panel-tool",
      "aria-label": t("inspector.open"),
      title: t("inspector.open"),
    },
    icon("target")
  );
  inspectButton.addEventListener("click", () => openInspector());

  const previewPanel = h(
    "div",
    { class: "preview-panel" },
    h(
      "div",
      { class: "panel-bar" },
      h("span", { class: "panel-bar-title" }, icon("play"), t("exercise.preview")),
      h("span", { class: "panel-bar-spacer" }),
      inspectButton,
      previewSize,
      viewportSelect
    ),
    customRow,
    preview.element,
    h(
      "div",
      { class: "preview-footer" },
      h("span", { class: "dot", "aria-hidden": "true" }),
      previewStatus
    )
  );

  async function openInspector() {
    const viewport = inspectorViewport();
    let context;
    try {
      context = await createEvaluationContext({
        html: htmlValue,
        css: cssValue,
        lang: getLang(),
        viewport,
      });
    } catch {
      toast(t("inspector.error"), { tone: "error" });
      return;
    }

    const elements = [context.doc.body, ...context.doc.body.querySelectorAll("*")].slice(0, 80);
    if (!elements.length) {
      context.dispose();
      toast(t("inspector.empty"), { tone: "error" });
      return;
    }

    const propertyNames = [
      "display",
      "position",
      "width",
      "height",
      "margin",
      "padding",
      "border",
      "font-family",
      "font-size",
      "line-height",
      "color",
      "background-color",
      "gap",
      "flex-direction",
      "grid-template-columns",
    ];

    const elementSelect = h(
      "select",
      { class: "inspector-select", id: "inspector-element", "aria-label": t("inspector.element") },
      ...elements.map((element, index) =>
        h("option", { value: String(index) }, `${index === 0 ? "body" : describeElement(element)}${index === 0 ? "" : ` [${index}]`}`)
      )
    );
    const tableBody = h("tbody");
    const table = h(
      "table",
      { class: "inspector-table" },
      h(
        "thead",
        {},
        h("tr", {}, h("th", { text: t("inspector.property") }), h("th", { text: t("inspector.value") }))
      ),
      tableBody
    );

    function renderProperties() {
      const element = elements[Number(elementSelect.value)] ?? elements[0];
      tableBody.replaceChildren(
        ...propertyNames.map((property) =>
          h(
            "tr",
            {},
            h("th", { scope: "row", text: property }),
            h("td", { text: context.computed(element, property) || "—" })
          )
        )
      );
    }

    elementSelect.addEventListener("change", renderProperties);
    renderProperties();

    const content = [
      h("p", { class: "small muted", text: t("inspector.note") }),
      h(
        "div",
        { class: "inspector-controls" },
        h("label", { class: "field-label", for: "inspector-element", text: t("inspector.element") }),
        elementSelect
      ),
      h("div", { class: "inspector-table-wrap" }, table)
    ];

    openDialog({
      title: t("inspector.title"),
      content,
      actions: [{ label: t("common.close"), value: "close", variant: "btn-primary" }],
    }).finally(() => context.dispose());
  }

  function inspectorViewport() {
    const preset = viewportSelect.value;
    if (preset === "custom") {
      return {
        width: Number(customWidth.value) || 1024,
        height: Number(customHeight.value) || 768,
      };
    }
    if (preset === "desktop") return { width: 1024, height: 768 };
    if (preset === "tablet") return { width: 768, height: 1024 };
    if (preset === "mobile") return { width: 390, height: 844 };
    return { width: 1024, height: 768 };
  }

  function describeElement(element) {
    const tag = element.tagName?.toLowerCase() ?? "node";
    const id = element.id ? `#${element.id}` : "";
    const classes = [...(element.classList ?? [])].slice(0, 3).map((name) => `.${name}`).join("");
    return `${tag}${id}${classes}`;
  }

  const headerStatus = h("span", {
    class: `badge ${completed ? "badge-ok" : ""}`.trim(),
    text: completed ? t("exercise.passLabel") : t("common.notStarted"),
  });

  const runButton = h(
    "button",
    { type: "button", class: "btn", title: t("exercise.runHint") },
    icon("play"),
    h("span", { text: t("exercise.run") })
  );

  const resetButton = h(
    "button",
    { type: "button", class: "btn btn-ghost" },
    icon("reset"),
    h("span", { text: t("exercise.reset") })
  );

  const checkLabel = h("span", { text: t("exercise.check") });
  const checkButton = h(
    "button",
    { type: "button", class: "btn btn-primary", title: t("exercise.checkHint") },
    icon("check"),
    checkLabel
  );

  const header = h(
    "header",
    { class: "exercise-head" },
    h(
      "div",
      { class: "exercise-head-copy" },
      breadcrumb([
        { label: t("exercise.breadcrumb"), href: "#/exercises" },
        ...(lesson ? [{ label: pick(lesson.title), href: `#/lesson/${lesson.id}` }] : []),
        { label: pick(exercise.title) },
      ]),
      h("h1", { text: pick(exercise.title) }),
      h(
        "div",
        { class: "exercise-head-sub" },
        difficultyBadge(exercise.difficulty),
        familyBadge(exercise.family),
        lesson
          ? h("a", { href: `#/lesson/${lesson.id}` }, icon("book"), pick(lesson.title))
          : null,
        headerStatus
      )
    ),
    h("div", { class: "exercise-head-actions" }, resetButton, runButton, checkButton)
  );

  const requirementsList = h("ul", { class: "requirements-list" });
  const requirementsCount = h("span", {
    class: "score-value",
    text: `0/${exercise.requirements?.length ?? 0}`,
  });
  const requirementsBar = progressBar(0, { label: t("exercise.requirements") });

  function renderRequirements(result = null) {
    const resultsById = new Map(
      (result?.requirements ?? []).map((item) => [item.id, item])
    );
    const items = (exercise.requirements ?? []).map((requirement) => {
      const checkResult = resultsById.get(requirement.id);
      const state = checkResult ? (checkResult.passed ? "pass" : "fail") : "pending";
      const detail = checkResult
        ? checkResult.passed
          ? t("exercise.requirementPass")
          : reasonMessage(checkResult)
        : null;

      return h(
        "li",
        { class: "requirement", dataset: { state } },
        h(
          "span",
          { class: "requirement-icon", "aria-hidden": "true" },
          state === "pass" ? icon("check") : state === "fail" ? icon("close") : null
        ),
        h(
          "div",
          { class: "requirement-copy" },
          h("strong", { text: pick(requirement.label) }),
          detail ? h("div", { class: "requirement-detail", text: detail }) : null
        )
      );
    });
    requirementsList.replaceChildren(...items);

    const total = exercise.requirements?.length ?? 0;
    const done = result ? result.requirements.filter((item) => item.passed).length : 0;
    requirementsCount.textContent = `${done}/${total}`;
    requirementsBar.setAttribute("aria-valuenow", String(result?.score ?? 0));
    requirementsBar.style.setProperty("--p", String(result?.score ?? 0));
  }

  const requirementsBlock = railBlock(
    "target",
    t("exercise.requirements"),
    h(
      "div",
      { class: "stack-3" },
      h(
        "div",
        { class: "score-line" },
        requirementsBar,
        requirementsCount
      ),
      requirementsList
    ),
    null
  );

  const feedbackBody = h("div", { class: "feedback-summary" });
  const feedbackBlock = railBlock("check-circle", t("exercise.feedback"), feedbackBody);

  function renderFeedback(result) {
    feedbackBody.replaceChildren();
    if (!result) {
      feedbackBody.className = "feedback-summary";
      feedbackBody.append(
        h("p", { text: t("exercise.feedbackIdle") }),
        h("p", { class: "muted", text: t("exercise.checkAuto") })
      );
      return;
    }

    const syntaxErrors = (result.diagnostics ?? []).filter(
      (item) => item.severity === "error"
    ).length;

    if (result.passed) {
      feedbackBody.className = "feedback-summary is-pass";
      feedbackBody.append(
        h("p", {}, h("strong", { text: t("exercise.feedbackPass") })),
        h("p", { text: pick(exercise.feedback?.pass) }),
        h("p", { class: "muted", text: t("exercise.passNote") })
      );
    } else {
      feedbackBody.className = "feedback-summary is-fail";
      feedbackBody.append(
        h("p", {}, h("strong", { text: t("exercise.feedbackFail") })),
        h("p", { text: pick(exercise.feedback?.fail) })
      );
      if (syntaxErrors > 0) {
        feedbackBody.append(
          h("p", { class: "status-error", text: t("exercise.syntaxErrors", { count: syntaxErrors }) })
        );
      }
      feedbackBody.append(h("p", { class: "muted", text: t("exercise.checkAuto") }));
    }
  }

  function railBlock(iconName, title, body, extra = null) {
    return h(
      "section",
      { class: "rail-block" },
      h(
        "div",
        { class: "rail-block-head" },
        h("h2", {}, icon(iconName), title),
        extra
      ),
      h("div", { class: "rail-block-body" }, body)
    );
  }

  /* Hints and solution ---------------------------------------------------- */
  const hintsCount = h("span", { class: "small muted" });
  const hintsList = h("div", { class: "hint-list" });
  const solutionHost = h("div", { class: "stack-3" });

  function refreshHintsMeta() {
    hintsCount.textContent = t("exercise.hintsUsed", {
      n: hintsRevealed.size,
      total: exercise.hints?.length ?? 0,
    });
    renderSolution();
  }

  function renderSolution() {
    solutionHost.replaceChildren();
    if (!solutionSeen) {
      const canShow =
        attemptsCount > 0 || hintsRevealed.size >= (exercise.hints?.length ?? 0);
      if (!canShow) {
        solutionHost.append(
          h("div", { class: "solution-box" }, h("p", { text: t("exercise.solutionLocked") }))
        );
      } else {
        const button = h(
          "button",
          { type: "button", class: "btn btn-soft btn-sm" },
          icon("lock"),
          h("span", { text: t("exercise.showSolution") })
        );
        button.addEventListener("click", async () => {
          const value = await openDialog({
            title: t("exercise.solutionConfirmTitle"),
            content: h("p", { text: t("exercise.solutionConfirmBody") }),
            actions: [
              { label: t("common.cancel"), value: "cancel", variant: "btn-ghost" },
              { label: t("exercise.solutionReveal"), value: "show", variant: "btn-primary" },
            ],
          });
          if (value !== "show") return;
          try {
            await markSolutionSeen(exercise);
          } catch {
            // The solution can still be shown; only persistence failed.
          }
          solutionSeen = true;
          renderSolution();
          toast(t("toast.solution"));
        });
        solutionHost.append(
          h("div", { class: "solution-box" }, h("p", { text: t("exercise.solutionReady") }), button)
        );
      }
      return;
    }

    const solutionCss = exercise.solution?.css ?? "";
    const block = codeBlock({ code: solutionCss, lang: "css" });
    const compareButton = h(
      "button",
      { type: "button", class: "btn btn-sm" },
      icon("compare"),
      h("span", { text: t("exercise.compareSolution") })
    );
    compareButton.addEventListener("click", () => {
      openDialog({
        title: t("exercise.compareTitle"),
        wide: true,
        content: h(
          "div",
          { class: "compare-grid" },
          h(
            "div",
            { class: "compare-column" },
            h("h3", { text: t("exercise.yourCode") }),
            codeBlock({ code: cssValue, lang: "css" }).element
          ),
          h(
            "div",
            { class: "compare-column" },
            h("h3", { text: t("exercise.referenceSolution") }),
            codeBlock({ code: solutionCss, lang: "css" }).element
          )
        ),
        actions: [{ label: t("common.close"), value: "close", variant: "btn-primary" }],
      });
    });

    solutionHost.append(
      h("span", { class: "badge badge-warn", text: t("exercise.solutionShown") }),
      block.element,
      compareButton
    );
    if (exercise.solution?.html) {
      solutionHost.append(codeBlock({ code: exercise.solution.html, lang: "html" }).element);
    }
  }

  const hintItems = (exercise.hints ?? []).map((hint, index) => {
    const body = h("div", { class: "hint-body", hidden: true, text: pick(hint) });
    const state = h("span", { class: "hint-state", text: t("exercise.hintShow") });
    const button = h(
      "button",
      { type: "button", class: "hint-toggle", "aria-expanded": "false" },
      icon("lightbulb"),
      h("span", { text: t("exercise.hintN", { n: index + 1 }) }),
      state
    );

    button.addEventListener("click", async () => {
      const open = body.hidden;
      body.hidden = !open;
      button.setAttribute("aria-expanded", open ? "true" : "false");
      state.textContent = open ? t("exercise.hintHide") : t("exercise.hintShow");

      if (open && !hintsRevealed.has(index)) {
        hintsRevealed.add(index);
        refreshHintsMeta();
        try {
          await recordHint(exercise, index);
        } catch {
          // Revealing a hint is local learning; persistence is best effort.
        }
      }
    });

    return h("div", { class: "hint-item" }, button, body);
  });

  if (hintItems.length) hintsList.append(...hintItems);
  const hintsBlock = railBlock(
    "lightbulb",
    t("exercise.hints"),
    h(
      "div",
      { class: "stack-3" },
      hintsCount,
      hintsList,
      h("hr", { class: "divider" }),
      h("div", { class: "stack-2" }, h("span", { class: "field-label", text: t("exercise.solution") }), solutionHost)
    )
  );

  /* Attempts -------------------------------------------------------------- */
  const attemptsBody = h("div", { class: "stack-2" });
  function renderAttempts(nextAttempts = attempts) {
    attempts = nextAttempts;
    if (!nextAttempts.length) {
      attemptsBody.replaceChildren(
        h("p", { class: "small muted", text: t("exercise.noAttempts") })
      );
      return;
    }
    attemptsBody.replaceChildren(
      h(
        "ul",
        { class: "attempt-list" },
        ...nextAttempts.map((attempt) =>
          h(
            "li",
            { class: "attempt-item" },
            icon(attempt.passed ? "check-circle" : "alert"),
            h("strong", { text: `${Math.round(attempt.score ?? 0)}%` }),
            h("span", { text: attempt.passed ? t("exercise.passLabel") : t("exercise.notPassedLabel") }),
            h("time", {
              text: formatRelative(attempt.at),
              datetime: new Date(attempt.at).toISOString(),
            })
          )
        )
      )
    );
  }
  const historyButton = h(
    "button",
    { type: "button", class: "btn btn-sm" },
    icon("chart"),
    h("span", { text: t("exercise.fullHistory") })
  );
  historyButton.addEventListener("click", async () => {
    let history = [];
    try {
      history = await getAttempts(exercise.id, 50);
    } catch {
      history = [];
    }

    const content = history.length
      ? h(
          "div",
          { class: "table-wrap" },
          h(
            "table",
            { class: "history-table" },
            h(
              "thead",
              {},
              h(
                "tr",
                {},
                h("th", { text: t("exercise.historyDate") }),
                h("th", { text: t("exercise.historyScore") }),
                h("th", { text: t("exercise.historyStatus") }),
                h("th", { text: t("exercise.historyFailed") })
              )
            ),
            h(
              "tbody",
              {},
              ...history.map((attempt) =>
                h(
                  "tr",
                  {},
                  h("td", { text: `${formatDate(attempt.at)} · ${formatTime(attempt.at)}` }),
                  h("td", { text: `${Math.round(attempt.score ?? 0)}%` }),
                  h("td", {
                    text: attempt.passed ? t("exercise.passLabel") : t("exercise.notPassedLabel"),
                  }),
                  h("td", {
                    text: String(
                      (attempt.requirements ?? []).filter((item) => !item.passed).length
                    ),
                  })
                )
              )
            )
          )
        )
      : h("p", { class: "small muted", text: t("exercise.historyEmpty") });

    openDialog({
      title: t("exercise.historyTitle"),
      wide: true,
      content,
      actions: [{ label: t("common.close"), value: "close", variant: "btn-primary" }],
    });
  });
  const attemptsBodyWithHistory = h(
    "div",
    { class: "stack-2" },
    attemptsBody,
    historyButton
  );
  const attemptsBlockWithHistory = railBlock(
    "chart",
    t("exercise.attempts"),
    attemptsBodyWithHistory
  );
  const relatedBlock = railBlock(
    "search",
    t("search.related"),
    relatedList(getRelatedEntries(content, exercise, "exercise", 5))
  );

  const rail = h(
    "aside",
    { class: "exercise-rail", "aria-label": t("exercise.stage") },
    requirementsBlock,
    feedbackBlock,
    hintsBlock,
    attemptsBlockWithHistory,
    relatedBlock
  );

  const stage = h(
    "section",
    { class: "exercise-stage", "aria-label": t("exercise.stage") },
    editorPanel,
    panelSplit.element,
    previewPanel
  );
  panelSplit.attach(stage);

  const view = h(
    "div",
    { class: "exercise-view" },
    header,
    h(
      "div",
      { class: "exercise-grid" },
      stage,
      rail
    )
  );

  /* Actions --------------------------------------------------------------- */
  function runPreview() {
    const at = preview.render({ html: htmlValue, css: cssValue });
    previewStatus.textContent = t("exercise.previewStatus", { time: formatTime(at) });
    updateDiagnostics(cssValue);
  }

  async function saveNow() {
    queueDraft({
      exerciseId: exercise.id,
      css: cssValue,
      html: exercise.editable?.html === true ? htmlValue : null,
    });
    const ok = await flushSave();
    if (!ok) toast(t("toast.storageError"), { tone: "error" });
  }

  async function checkExercise() {
    if (checking) return;
    checking = true;
    checkButton.disabled = true;
    checkLabel.textContent = t("exercise.checking");
    feedbackBody.className = "feedback-summary";
    feedbackBody.replaceChildren(
      h("p", {}, h("span", { class: "spinner", "aria-hidden": "true" }), " ", t("exercise.feedbackRunning")),
      h("p", { class: "muted", text: t("exercise.runningHint") })
    );

    runPreview();
    await flushSave();

    try {
      const result = await evaluateExercise({
        exercise,
        css: cssValue,
        html: htmlValue,
        lang: getLang(),
      });
      renderRequirements(result);
      renderFeedback(result);

      if (completed || result.passed) {
        completed = true;
        headerStatus.textContent = t("exercise.passLabel");
        headerStatus.className = "badge badge-ok";
      }

      try {
        record = await recordAttempt(exercise, result);
        attemptsCount = record?.attempts ?? attemptsCount + 1;
        const recent = await getAttempts(exercise.id, 5);
        renderAttempts(recent);
        refreshHintsMeta();
        window.dispatchEvent(new CustomEvent("cssls:progresschange"));
      } catch {
        toast(t("toast.storageError"), { tone: "error" });
      }

      if (result.passed) toast(t("toast.exerciseDone"), { tone: "ok" });
    } catch (error) {
      feedbackBody.className = "feedback-summary is-fail";
      feedbackBody.replaceChildren(
        h("p", {}, h("strong", { text: t("exercise.feedbackError") })),
        h("p", { text: t("error.eval") }),
        h("p", { class: "muted", text: String(error?.message ?? error) })
      );
    } finally {
      checking = false;
      checkButton.disabled = false;
      checkLabel.textContent = t("exercise.check");
    }
  }

  async function resetExercise() {
    const hasChanges = cssValue !== (exercise.css ?? "") ||
      (exercise.editable?.html === true && htmlValue !== (exercise.html ?? ""));
    if (hasChanges) {
      const value = await openDialog({
        title: t("exercise.resetTitle"),
        content: h("p", { text: t("exercise.resetBody") }),
        actions: [
          { label: t("common.cancel"), value: "cancel", variant: "btn-ghost" },
          { label: t("exercise.resetConfirm"), value: "reset", variant: "btn-danger" },
        ],
      });
      if (value !== "reset") return;
    }

    cssValue = exercise.css ?? "";
    htmlValue = exercise.html ?? "";
    cssEditor.setValue(cssValue);
    htmlEditor.setValue(htmlValue);
    try {
      await deleteDraft(exercise.id);
    } catch {
      // Reset still restores the editor.
    }
    draftLabel.textContent = t("exercise.noDraft");
    runPreview();
    updateCursor();
    toast(t("exercise.resetDone"));
  }

  runButton.addEventListener("click", runPreview);
  resetButton.addEventListener("click", resetExercise);
  checkButton.addEventListener("click", checkExercise);

  const onSaveEvent = (event) => {
    const state = event.detail?.state;
    if (state === "saved") {
      draftLabel.textContent = t("exercise.draftSavedAt", {
        time: formatTime(event.detail.lastSavedAt),
      });
    } else if (state === "error") {
      draftLabel.textContent = t("exercise.storageError");
      draftLabel.className = "status-error";
    } else if (state === "saving") {
      draftLabel.textContent = t("shell.saveSaving");
      draftLabel.className = "";
    }
  };
  window.addEventListener("cssls:savestatus", onSaveEvent, { signal: controller.signal });

  view.__cleanup = () => {
    controller.abort();
    panelSplit.destroy();
    flushSave();
  };

  renderRequirements();
  renderFeedback(null);
  refreshHintsMeta();
  renderAttempts(attempts);
  updateDiagnostics(cssValue);
  updateCursor();
  if (savedResult) {
    renderRequirements(savedResult);
    renderFeedback(savedResult);
  }
  if (draft) {
    draftLabel.textContent = t("exercise.draftSavedAt", { time: formatTime(draft.updatedAt) });
  }

  requestAnimationFrame(() => {
    runPreview();
    if (draft && draft.css && draft.css !== exercise.css) {
      toast(t("toast.draftRestored"), { tone: "ok" });
    }
  });

  return view;
}

function viewportSizeLabel(preset, custom = null) {
  switch (preset) {
    case "desktop":
      return "1024 × 768";
    case "tablet":
      return "768 × 1024";
    case "mobile":
      return "390 × 844";
    case "custom": {
      const width = Math.round(Number(custom?.width) || 1024);
      const height = Math.round(Number(custom?.height) || 768);
      return `${width} × ${height}`;
    }
    default:
      return "100%";
  }
}
