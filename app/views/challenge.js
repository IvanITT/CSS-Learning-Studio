import { h, icon } from "../core/dom.js";
import { getRelatedEntries } from "../content/related.js";
import { relatedList } from "../components/related.js";
import { t, pick, getLang, formatTime } from "../i18n/i18n.js";
import {
  getProgress,
  recordChallengeAttempt,
  recordChallengeHint,
  markChallengeSolutionSeen,
  updateChallengeProgress,
} from "../persistence/progress.js";
import { getDraft, deleteDraft } from "../persistence/drafts.js";
import { queueDraft, flushSave } from "../persistence/autosave.js";
import { getPreferences, updatePreferences } from "../persistence/preferences.js";
import { createEditor } from "../simulator/editor.js";
import { createPreview } from "../simulator/preview.js";
import { createPanelSplit } from "../simulator/split.js";
import { evaluateExercise } from "../evaluator/engine.js";
import { toast } from "../components/toast.js";
import { openDialog, confirmDialog } from "../components/dialog.js";
import { codeBlock } from "../components/code-block.js";
import { progressBar } from "../components/progress.js";
import {
  breadcrumb,
  difficultyBadge,
  emptyState,
  reasonMessage,
} from "./helpers.js";
import { trackBadge } from "./challenges.js";

function fileContent(challenge, type) {
  const file = (challenge.files ?? []).find((item) => item.type === type);
  return file?.content ?? "";
}

export async function renderChallenge({ content, challengeId }) {
  const challenge = content.getChallenge?.(challengeId) ?? null;
  if (!challenge) {
    return h(
      "div",
      { class: "view" },
      breadcrumb([{ label: t("challenge.breadcrumb"), href: "#/challenges" }, { label: t("challenge.notFoundTitle") }]),
      emptyState({
        iconName: "target",
        title: t("challenge.notFoundTitle"),
        body: t("challenge.notFoundBody"),
        action: h("a", { class: "btn btn-primary", href: "#/challenges", text: t("challenge.back") }),
      })
    );
  }

  const prefs = getPreferences();
  let record = null;
  let draft = null;
  try {
    record = await getProgress(`challenge:${challenge.id}`);
    draft = await getDraft(challenge.id);
  } catch {
    record = null;
  }

  const starterHtml = fileContent(challenge, "html");
  const starterCss = fileContent(challenge, "css");
  let htmlValue = draft?.html ?? starterHtml;
  let cssValue = draft?.css ?? starterCss;
  let completed = record?.status === "completed";
  let hintsRevealed = new Set(record?.hintsRevealed ?? []);
  let solutionSeen = Boolean(record?.solutionSeen);
  let checklist = new Set(record?.checklist ?? []);
  let attemptsCount = record?.attempts ?? 0;
  let checking = false;
  let currentTab = "html";

  const preview = createPreview({ title: t("challenge.preview"), lang: getLang() });
  preview.setViewport(prefs.viewport, prefs.viewportCustom);
  const panelSplit = createPanelSplit({
    initial: prefs.panelSplit,
    onChange: (value) => updatePreferences({ panelSplit: value }),
  });

  const previewStatus = h("span", { text: t("exercise.previewIdle") });
  const htmlEditor = createEditor({
    value: htmlValue,
    language: "html",
    label: t("challenge.fileHtml"),
    onChange(value) {
      htmlValue = value;
      queueDraft({ exerciseId: challenge.id, css: cssValue, html: value });
    },
    onRun: runPreview,
    onSave: saveNow,
    onCheck: checkChallenge,
  });
  const cssEditor = createEditor({
    value: cssValue,
    language: "css",
    label: t("challenge.fileCss"),
    onChange(value) {
      cssValue = value;
      queueDraft({ exerciseId: challenge.id, css: value, html: htmlValue });
    },
    onRun: runPreview,
    onSave: saveNow,
    onCheck: checkChallenge,
  });

  function activeEditor() {
    return currentTab === "html" ? htmlEditor : cssEditor;
  }

  const htmlTab = h(
    "button",
    {
      type: "button",
      class: "editor-tab",
      id: "tab-challenge-html",
      role: "tab",
      "aria-selected": "true",
      "aria-controls": "challenge-editor-html",
    },
    h("span", { class: "file-dot", "aria-hidden": "true" }),
    t("challenge.fileHtml")
  );
  const cssTab = h(
    "button",
    {
      type: "button",
      class: "editor-tab",
      id: "tab-challenge-css",
      role: "tab",
      "aria-selected": "false",
      "aria-controls": "challenge-editor-css",
    },
    h("span", { class: "file-dot", "aria-hidden": "true" }),
    t("challenge.fileCss")
  );
  htmlEditor.element.id = "challenge-editor-html";
  htmlEditor.element.setAttribute("role", "tabpanel");
  htmlEditor.element.setAttribute("aria-labelledby", "tab-challenge-html");
  cssEditor.element.id = "challenge-editor-css";
  cssEditor.element.setAttribute("role", "tabpanel");
  cssEditor.element.setAttribute("aria-labelledby", "tab-challenge-css");
  cssEditor.element.hidden = true;

  function selectTab(tab) {
    currentTab = tab;
    const htmlActive = tab === "html";
    htmlTab.setAttribute("aria-selected", htmlActive ? "true" : "false");
    cssTab.setAttribute("aria-selected", htmlActive ? "false" : "true");
    htmlEditor.element.hidden = !htmlActive;
    cssEditor.element.hidden = htmlActive;
    requestAnimationFrame(() => activeEditor().focus());
  }

  htmlTab.addEventListener("click", () => selectTab("html"));
  cssTab.addEventListener("click", () => selectTab("css"));
  const tabs = h(
    "div",
    { class: "editor-tabs", role: "tablist", "aria-label": t("challenge.editor") },
    htmlTab,
    cssTab
  );
  tabs.addEventListener("keydown", (event) => {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    selectTab(currentTab === "html" ? "css" : "html");
  });

  const editorPanel = h(
    "div",
    { class: "editor-panel" },
    h("div", { class: "panel-bar" }, tabs, h("span", { class: "panel-bar-spacer" })),
    htmlEditor.element,
    cssEditor.element
  );

  const previewPanel = h(
    "div",
    { class: "preview-panel" },
    h(
      "div",
      { class: "panel-bar" },
      h("span", { class: "panel-bar-title" }, icon("play"), t("challenge.preview")),
      h("span", { class: "panel-bar-spacer" })
    ),
    preview.element,
    h(
      "div",
      { class: "preview-footer" },
      h("span", { class: "dot", "aria-hidden": "true" }),
      previewStatus
    )
  );

  const runButton = h(
    "button",
    { type: "button", class: "btn" },
    icon("play"),
    h("span", { text: t("challenge.run") })
  );
  const resetButton = h(
    "button",
    { type: "button", class: "btn btn-ghost" },
    icon("reset"),
    h("span", { text: t("challenge.reset") })
  );
  const checkLabel = h("span", { text: t("challenge.check") });
  const checkButton = h(
    "button",
    { type: "button", class: "btn btn-primary" },
    icon("check"),
    checkLabel
  );

  const headerStatus = h("span", {
    class: `badge ${completed ? "badge-ok" : ""}`.trim(),
    text: completed
      ? t("challenge.passLabel")
      : attemptsCount > 0
        ? t("challenge.inProgress")
        : t("challenge.notStarted"),
  });

  const header = h(
    "header",
    { class: "exercise-head" },
    h(
      "div",
      { class: "exercise-head-copy" },
      breadcrumb([{ label: t("challenge.breadcrumb"), href: "#/challenges" }, { label: pick(challenge.title) }]),
      h("h1", { text: pick(challenge.title) }),
      h(
        "div",
        { class: "exercise-head-sub" },
        trackBadge(challenge.track),
        difficultyBadge(challenge.difficulty),
        h("span", {}, icon("clock"), t("common.minutes", { n: challenge.estimatedMinutes ?? 0 })),
        headerStatus
      )
    ),
    h("div", { class: "exercise-head-actions" }, resetButton, runButton, checkButton)
  );

  /* Requirements --------------------------------------------------------- */
  const requirementsList = h("ul", { class: "requirements-list" });
  const requirementsCount = h("span", {
    class: "score-value",
    text: `0/${challenge.requirements?.length ?? 0}`,
  });
  const requirementsBar = progressBar(0, { label: t("challenge.requirements") });

  function renderRequirements(result = null) {
    const resultsById = new Map((result?.requirements ?? []).map((item) => [item.id, item]));
    const items = (challenge.requirements ?? []).map((requirement) => {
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
    const total = challenge.requirements?.length ?? 0;
    const done = result ? result.requirements.filter((item) => item.passed).length : 0;
    requirementsCount.textContent = `${done}/${total}`;
    requirementsBar.setAttribute("aria-valuenow", String(result?.score ?? 0));
    requirementsBar.style.setProperty("--p", String(result?.score ?? 0));
  }

  const feedbackBody = h("div", { class: "feedback-summary" });
  function renderFeedback(result = null) {
    if (!result) {
      feedbackBody.className = "feedback-summary";
      feedbackBody.replaceChildren(
        h("p", { text: t("challenge.feedbackIdle") }),
        h("p", { class: "muted", text: t("challenge.checkAuto") })
      );
      return;
    }
    if (result.passed) {
      feedbackBody.className = "feedback-summary is-pass";
      feedbackBody.replaceChildren(
        h("p", {}, h("strong", { text: t("challenge.feedbackPass") })),
        h("p", { text: pick(challenge.feedback?.pass) })
      );
    } else {
      feedbackBody.className = "feedback-summary is-fail";
      feedbackBody.replaceChildren(
        h("p", {}, h("strong", { text: t("challenge.feedbackFail") })),
        h("p", { text: pick(challenge.feedback?.fail) }),
        h("p", { class: "muted", text: t("challenge.checkAuto") })
      );
    }
  }

  /* Checklist ------------------------------------------------------------ */
  const checklistProgress = h("span", { class: "small muted" });
  const checklistList = h("div", { class: "challenge-checklist" });

  function refreshChecklistProgress() {
    checklistProgress.textContent = t("challenge.checklistProgress", {
      done: checklist.size,
      total: challenge.checklist?.length ?? 0,
    });
  }

  function renderChecklist() {
    checklistList.replaceChildren(
      ...(challenge.checklist ?? []).map((item, index) => {
        const checkbox = h("input", {
          type: "checkbox",
          class: "check",
          checked: checklist.has(index) || null,
        });
        checkbox.addEventListener("change", async () => {
          if (checkbox.checked) checklist.add(index);
          else checklist.delete(index);
          refreshChecklistProgress();
          try {
            await updateChallengeProgress(challenge, {
              checklist: [...checklist].sort((a, b) => a - b),
            });
          } catch {
            // Checklist persistence is local and best effort.
          }
        });
        return h(
          "label",
          { class: "challenge-check-item" },
          checkbox,
          h("span", { text: pick(item) })
        );
      })
    );
    refreshChecklistProgress();
  }

  /* Hints and solution --------------------------------------------------- */
  const hintsCount = h("span", { class: "small muted" });
  const hintsList = h("div", { class: "hint-list" });
  const solutionHost = h("div", { class: "stack-3" });

  function refreshHintsMeta() {
    hintsCount.textContent = t("challenge.hintsUsed", {
      n: hintsRevealed.size,
      total: challenge.hints?.length ?? 0,
    });
    renderSolution();
  }

  function renderSolution() {
    solutionHost.replaceChildren();
    if (!solutionSeen) {
      const canShow = attemptsCount > 0 || hintsRevealed.size >= (challenge.hints?.length ?? 0);
      if (!canShow) {
        solutionHost.append(h("div", { class: "solution-box" }, h("p", { text: t("challenge.solutionLocked") })));
        return;
      }
      const button = h(
        "button",
        { type: "button", class: "btn btn-soft btn-sm" },
        icon("lock"),
        h("span", { text: t("challenge.showSolution") })
      );
      button.addEventListener("click", async () => {
        const value = await openDialog({
          title: t("challenge.solutionConfirmTitle"),
          content: h("p", { text: t("challenge.solutionConfirmBody") }),
          actions: [
            { label: t("common.cancel"), value: "cancel", variant: "btn-ghost" },
            { label: t("challenge.showSolution"), value: "show", variant: "btn-primary" },
          ],
        });
        if (value !== "show") return;
        try {
          await markChallengeSolutionSeen(challenge);
        } catch {
          // Show the solution even when persistence fails.
        }
        solutionSeen = true;
        renderSolution();
      });
      solutionHost.append(
        h("div", { class: "solution-box" }, h("p", { text: t("challenge.solutionReady") }), button)
      );
      return;
    }

    solutionHost.append(
      h("span", { class: "badge badge-warn", text: t("challenge.solutionShown") }),
      codeBlock({ code: challenge.solution?.html ?? "", lang: "html" }).element,
      codeBlock({ code: challenge.solution?.css ?? "", lang: "css" }).element
    );
  }

  const hintItems = (challenge.hints ?? []).map((hint, index) => {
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
          await recordChallengeHint(challenge, index);
        } catch {
          // Hint persistence is best effort.
        }
      }
    });
    return h("div", { class: "hint-item" }, button, body);
  });
  hintsList.append(...hintItems);

  function railBlock(iconName, title, body) {
    return h(
      "section",
      { class: "rail-block" },
      h("div", { class: "rail-block-head" }, h("h2", {}, icon(iconName), title)),
      h("div", { class: "rail-block-body" }, body)
    );
  }

  const requirementsBlock = railBlock(
    "target",
    t("challenge.requirements"),
    h("div", { class: "stack-3" }, h("div", { class: "score-line" }, requirementsBar, requirementsCount), requirementsList)
  );
  const feedbackBlock = railBlock("check-circle", t("exercise.feedback"), feedbackBody);
  const checklistBlock = railBlock(
    "check",
    t("challenge.checklist"),
    h("div", { class: "stack-3" }, h("p", { class: "small muted", text: t("challenge.checklistHelp") }), checklistProgress, checklistList)
  );
  const hintsBlock = railBlock(
    "lightbulb",
    t("challenge.hints"),
    h(
      "div",
      { class: "stack-3" },
      hintsCount,
      hintsList,
      h("hr", { class: "divider" }),
      h("div", { class: "stack-2" }, h("span", { class: "field-label", text: t("challenge.solution") }), solutionHost)
    )
  );
  const relatedBlock = railBlock(
    "search",
    t("search.related"),
    relatedList(getRelatedEntries(content, challenge, "challenge", 5))
  );

  const rail = h(
    "aside",
    { class: "exercise-rail", "aria-label": t("challenge.stage") },
    requirementsBlock,
    feedbackBlock,
    checklistBlock,
    hintsBlock,
    relatedBlock
  );

  const stage = h(
    "section",
    { class: "exercise-stage", "aria-label": t("challenge.stage") },
    editorPanel,
    panelSplit.element,
    previewPanel
  );
  panelSplit.attach(stage);

  const view = h(
    "div",
    { class: "exercise-view challenge-view" },
    header,
    h("div", { class: "exercise-grid" }, stage, rail)
  );

  function runPreview() {
    const at = preview.render({ html: htmlValue, css: cssValue });
    previewStatus.textContent = t("exercise.previewStatus", { time: formatTime(at) });
  }

  async function saveNow() {
    queueDraft({ exerciseId: challenge.id, css: cssValue, html: htmlValue });
    const ok = await flushSave();
    if (!ok) toast(t("challenge.storageError"), { tone: "error" });
  }

  async function checkChallenge() {
    if (checking) return;
    checking = true;
    checkButton.disabled = true;
    checkLabel.textContent = t("challenge.checking");
    runPreview();
    await flushSave();
    try {
      const result = await evaluateExercise({
        exercise: challenge,
        css: cssValue,
        html: htmlValue,
        lang: getLang(),
      });
      renderRequirements(result);
      renderFeedback(result);
      attemptsCount += 1;
      if (completed || result.passed) {
        completed = true;
        headerStatus.className = "badge badge-ok";
        headerStatus.textContent = t("challenge.passLabel");
      }
      try {
        await recordChallengeAttempt(challenge, result);
      } catch {
        // Evaluation result remains visible even if persistence fails.
      }
      renderSolution();
    } catch (error) {
      feedbackBody.className = "feedback-summary is-fail";
      feedbackBody.replaceChildren(
        h("p", { text: t("error.body") }),
        h("p", { class: "small muted", text: String(error?.message ?? error) })
      );
    } finally {
      checking = false;
      checkButton.disabled = false;
      checkLabel.textContent = t("challenge.check");
    }
  }

  resetButton.addEventListener("click", async () => {
    const ok = await confirmDialog({
      title: t("challenge.resetTitle"),
      message: t("challenge.resetBody"),
      confirmLabel: t("challenge.resetConfirm"),
      cancelLabel: t("challenge.resetCancel"),
    });
    if (!ok) return;
    htmlValue = starterHtml;
    cssValue = starterCss;
    htmlEditor.setValue(starterHtml);
    cssEditor.setValue(starterCss);
    try {
      await deleteDraft(challenge.id);
    } catch {
      // The draft can be replaced by the next autosave.
    }
    runPreview();
    toast(t("exercise.resetDone"));
  });

  runButton.addEventListener("click", runPreview);
  checkButton.addEventListener("click", checkChallenge);

  renderRequirements(record?.lastResult ?? null);
  renderFeedback(record?.lastResult ?? null);
  renderChecklist();
  refreshHintsMeta();
  runPreview();

  return view;
}
