import { h, icon } from "../core/dom.js";
import { t, setLang, formatDate } from "../i18n/i18n.js";
import {
  getPreferences,
  updatePreferences,
} from "../persistence/preferences.js";
import { setTheme, applyTheme, setEditorTheme, applyEditorTheme } from "../theme/theme.js";
import { resetCourse } from "../persistence/reset.js";
import { inspectStorage, formatBytes } from "../persistence/storage.js";
import {
  BackupError,
  MAX_BACKUP_BYTES,
  downloadBackup,
  importBackup,
  parseBackupText,
} from "../persistence/backup.js";
import { toast } from "../components/toast.js";
import { openDialog } from "../components/dialog.js";
import { pageHead } from "./helpers.js";

export async function renderSettings() {
  const prefs = getPreferences();

  const languageControl = segmented(
    "settings-lang",
    [
      { value: "es", label: t("settings.spanish") },
      { value: "en", label: t("settings.english") },
    ],
    prefs.lang,
    (value) => {
      updatePreferences({ lang: value });
      setLang(value);
    },
    t("settings.language")
  );

  const themeControl = segmented(
    "settings-theme",
    [
      { value: "light", label: t("settings.themeLight") },
      { value: "dark", label: t("settings.themeDark") },
      { value: "system", label: t("settings.themeSystem") },
    ],
    prefs.theme,
    (value) => {
      setTheme(value);
      toast(t("settings.saved"), { tone: "ok" });
    },
    t("settings.theme")
  );

  const editorControl = segmented(
    "settings-editor-theme",
    [
      { value: "dark", label: t("settings.editorDark") },
      { value: "light", label: t("settings.editorLight") },
    ],
    prefs.editorTheme,
    (value) => {
      setEditorTheme(value);
      toast(t("settings.saved"), { tone: "ok" });
    },
    t("settings.editor")
  );

  const storageText = h("span", { text: t("settings.storageChecking") });
  const storageDot = h("span", { class: "dot", "aria-hidden": "true" });
  const storageStatus = h(
    "div",
    { class: "storage-status", role: "status" },
    storageDot,
    storageText
  );
  function applyStorageStatus(health) {
    if (!health?.ok) {
      storageDot.style.color = "var(--danger)";
      storageText.textContent = t("settings.storageError");
      return;
    }
    storageDot.style.color =
      health.quota && health.usage / health.quota > 0.8 ? "var(--warn)" : "var(--ok)";
    storageText.textContent =
      health.quota !== null
        ? t("settings.storageHealthy", {
            version: health.schemaVersion,
            usage: formatBytes(health.usage),
            quota: formatBytes(health.quota),
          })
        : t("settings.storageHealthyNoQuota", { version: health.schemaVersion });
  }

  async function refreshStorage() {
    storageDot.style.color = "var(--muted)";
    storageText.textContent = t("settings.storageChecking");
    applyStorageStatus(await inspectStorage());
  }
  refreshStorage();

  const resetButton = h(
    "button",
    { type: "button", class: "btn btn-outline-danger" },
    icon("reset"),
    h("span", { text: t("settings.resetButton") })
  );

  resetButton.addEventListener("click", async () => {
    const draftsCheck = h("input", {
      type: "checkbox",
      id: "reset-drafts",
      class: "input-check",
      checked: true,
    });
    const prefsCheck = h("input", {
      type: "checkbox",
      id: "reset-prefs",
      class: "input-check",
      checked: false,
    });

    const content = [
      h("p", { text: t("settings.resetDialogIntro") }),
      h(
        "ul",
        {},
        h("li", { text: t("settings.resetItemProgress") }),
        h("li", { text: t("settings.resetItemAttempts") }),
        h("li", { text: t("settings.resetItemActivity") })
      ),
      h(
        "label",
        { class: "check-row", for: "reset-drafts" },
        draftsCheck,
        h(
          "span",
          { class: "check-copy" },
          h("strong", { text: t("settings.resetDrafts") }),
          h("span", { text: t("settings.resetDraftsHelp") })
        )
      ),
      h(
        "label",
        { class: "check-row", for: "reset-prefs" },
        prefsCheck,
        h(
          "span",
          { class: "check-copy" },
          h("strong", { text: t("settings.resetPrefs") }),
          h("span", { text: t("settings.resetPrefsHelp") })
        )
      )
    ];

    const value = await openDialog({
      title: t("settings.resetDialogTitle"),
      content,
      actions: [
        { label: t("settings.resetCancel"), value: "cancel", variant: "btn-ghost" },
        { label: t("settings.resetConfirm"), value: "reset", variant: "btn-danger" },
      ],
    });

    if (value !== "reset") return;

    try {
      await resetCourse({
        clearDrafts: draftsCheck.checked,
        resetPrefs: prefsCheck.checked,
      });
    } catch {
      toast(t("toast.storageError"), { tone: "error" });
      return;
    }

    if (prefsCheck.checked) {
      const defaults = getPreferences();
      setLang(defaults.lang);
      applyTheme(defaults.theme);
      applyEditorTheme(defaults.editorTheme);
    }

    window.dispatchEvent(new CustomEvent("cssls:progresschange"));
    toast(
      prefsCheck.checked ? t("settings.resetDoneFull") : t("settings.resetDone"),
      { tone: "ok" }
    );
    window.location.hash = "#/";
  });

  const exportButton = h(
    "button",
    { type: "button", class: "btn btn-sm" },
    icon("download"),
    h("span", { text: t("settings.backupExport") })
  );
  const importButton = h(
    "button",
    { type: "button", class: "btn btn-sm" },
    icon("upload"),
    h("span", { text: t("settings.backupImport") })
  );
  const importInput = h("input", {
    type: "file",
    accept: ".json,application/json",
    hidden: true,
    "aria-label": t("settings.backupImport"),
  });

  exportButton.addEventListener("click", async () => {
    exportButton.disabled = true;
    try {
      await downloadBackup();
      toast(t("settings.backupExported"), { tone: "ok" });
    } catch {
      toast(t("settings.backupExportError"), { tone: "error" });
    } finally {
      exportButton.disabled = false;
    }
  });

  importButton.addEventListener("click", () => importInput.click());
  importInput.addEventListener("change", async () => {
    const file = importInput.files?.[0];
    importInput.value = "";
    if (!file) return;

    try {
      if (file.size > MAX_BACKUP_BYTES) throw new BackupError("too-large");
      const parsed = parseBackupText(await file.text());
      const prefsCheck = h("input", {
        type: "checkbox",
        class: "input-check",
        checked: true,
      });
      const content = [
        h("p", { text: t("settings.backupImportIntro") }),
        h("p", {
          text: t("settings.backupSummary", {
            progress: parsed.summary.counts.progress,
            attempts: parsed.summary.counts.attempts,
            drafts: parsed.summary.counts.drafts,
            activity: parsed.summary.counts.activity,
          }),
        }),
        parsed.summary.exportedAt
          ? h("p", {
              class: "small muted",
              text: t("settings.backupDate", { date: formatDate(parsed.summary.exportedAt) }),
            })
          : null,
        h(
          "label",
          { class: "check-row" },
          prefsCheck,
          h(
            "span",
            { class: "check-copy" },
            h("strong", { text: t("settings.backupIncludePrefs") }),
            h("span", { text: t("settings.backupIncludePrefsHelp") })
          )
        ),
      ];
      const value = await openDialog({
        title: t("settings.backupImportTitle"),
        content,
        actions: [
          { label: t("common.cancel"), value: "cancel", variant: "btn-ghost" },
          { label: t("settings.backupImportConfirm"), value: "import", variant: "btn-danger" },
        ],
      });
      if (value !== "import") return;

      importButton.disabled = true;
      await importBackup(parsed.backup, {
        replace: true,
        includePreferences: prefsCheck.checked,
      });
      if (prefsCheck.checked) {
        const restored = getPreferences();
        setLang(restored.lang);
        applyTheme(restored.theme);
        applyEditorTheme(restored.editorTheme);
      }
      toast(t("settings.backupImported"), { tone: "ok" });
      refreshStorage();
    } catch (error) {
      const key =
        error instanceof BackupError && error.code === "too-large"
          ? "settings.backupTooLarge"
          : "settings.backupInvalid";
      toast(t(key), { tone: "error" });
    } finally {
      importButton.disabled = false;
    }
  });

  const featureRows = [
    ["settings.featureLesson", true],
    ["settings.featureSimulator", true],
    ["settings.featureEvaluation", true],
    ["settings.featureAutosave", true],
    ["settings.featureBackup", true],
    ["settings.featureMigrations", true],
    ["settings.featureReset", true],
    ["settings.featureCourseEngine", true],
    ["settings.featureAutocomplete", true],
    ["settings.featureInspector", true],
    ["settings.featureSearch", true],
    ["settings.featureChallenges", true],
    ["settings.featureReference", true],
    ["settings.featureProgress", true],
    ["settings.featureAudit", true],
  ];

  return h(
    "div",
    { class: "view" },
    pageHead({
      kicker: t("settings.kicker"),
      title: t("settings.title"),
      lead: t("settings.lead"),
      actions: h("span", { class: "badge badge-accent", text: t("settings.version") }),
    }),
    h(
      "div",
      { class: "settings-layout" },
      h(
        "div",
        { class: "settings-stack" },
        settingsSection(
          "globe",
          t("settings.language"),
          t("settings.languageHelp"),
          settingsRow(
            h(
              "div",
              { class: "settings-row-copy" },
              h("strong", { text: `${t("settings.spanish")} / ${t("settings.english")}` })
            ),
            languageControl
          )
        ),
        settingsSection(
          "sun",
          t("settings.theme"),
          t("settings.themeHelp"),
          settingsRow(
            h("div", { class: "settings-row-copy" }, h("strong", { text: t("settings.interface") })),
            themeControl
          ),
          settingsRow(
            h("div", { class: "settings-row-copy" }, h("strong", { text: t("settings.editor") }), h("span", { text: t("settings.editorHelp") })),
            editorControl
          )
        ),
        settingsSection(
          "layers",
          t("settings.data"),
          t("settings.storageDetail"),
          settingsRow(
            h("div", { class: "settings-row-copy" }, h("strong", { text: t("settings.storage") })),
            h(
              "div",
              { class: "settings-actions" },
              storageStatus,
              h(
                "button",
                {
                  type: "button",
                  class: "btn btn-sm",
                  onclick: refreshStorage,
                },
                h("span", { text: t("common.retry") })
              )
            )
          ),
          settingsRow(
            h(
              "div",
              { class: "settings-row-copy" },
              h("strong", { text: t("settings.backup") }),
              h("span", { text: t("settings.backupHelp") })
            ),
            h(
              "div",
              { class: "settings-actions" },
              exportButton,
              importButton,
              importInput
            )
          ),
          h(
            "div",
            { class: "settings-features" },
            h("h3", { text: t("settings.features") }),
            h("p", { class: "small muted", text: t("settings.featuresHelp") }),
            h(
              "div",
              { class: "table-wrap" },
              h(
                "table",
                { class: "feature-table" },
                h(
                  "thead",
                  {},
                  h("tr", {}, h("th", { text: t("settings.feature") }), h("th", { text: t("settings.status") }))
                ),
                h(
                  "tbody",
                  {},
                  ...featureRows.map(([key, status]) =>
                    h(
                      "tr",
                      {},
                      h("td", { text: t(key) }),
                      h(
                        "td",
                        {},
                        status === true
                          ? h("span", { class: "badge badge-ok", text: t("settings.available") })
                          : h("span", { class: "badge", text: t("settings.plannedPhase", { phase: status }) })
                      )
                    )
                  )
                )
              )
            )
          )
        ),
        h(
          "section",
          { class: "settings-section danger-zone" },
          h("h2", {}, icon("alert"), t("settings.resetTitle")),
          h("p", { text: t("settings.resetHelp") }),
          resetButton
        )
      ),
      h(
        "aside",
        { class: "settings-stack" },
        h(
          "section",
          { class: "settings-section" },
          h("h2", {}, icon("info"), t("settings.about")),
          h("p", { text: t("settings.aboutText") }),
          h("p", { class: "small muted", text: t("settings.version") })
        ),
        h(
          "section",
          { class: "settings-section" },
          h("h2", {}, icon("lock"), t("dashboard.metaOffline")),
          h("p", { class: "small muted", text: t("settings.storageDetail") })
        )
      )
    )
  );
}

function settingsSection(iconName, title, description, ...rows) {
  return h(
    "section",
    { class: "settings-section" },
    h("h2", {}, icon(iconName), title),
    description ? h("p", { text: description }) : null,
    ...rows
  );
}

function settingsRow(copy, control) {
  return h("div", { class: "settings-row" }, copy, control);
}

function segmented(name, options, selected, onChange, label) {
  const group = h("div", {
    class: "segmented",
    role: "radiogroup",
    "aria-label": label,
  });
  for (const option of options) {
    const input = h("input", {
      type: "radio",
      name,
      value: option.value,
      checked: option.value === selected || null,
    });
    input.addEventListener("change", () => {
      if (input.checked) onChange(option.value);
    });
    group.append(h("label", {}, input, h("span", { text: option.label })));
  }
  return group;
}
