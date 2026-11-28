/**
 * Draft autosave. A "saved" state is only emitted after the IndexedDB
 * transaction completes; failures keep the pending data and surface an error.
 */

import { saveDraft } from "./drafts.js";

const DEBOUNCE_MS = 700;
const pending = new Map();
let timer = null;
let state = "idle";
let lastSavedAt = null;
let lastError = null;

export function queueDraft({ exerciseId, css, html = null }) {
  pending.set(exerciseId, {
    exerciseId,
    css: String(css ?? ""),
    html: html === null ? null : String(html),
  });
  setState("saving");
  if (timer) clearTimeout(timer);
  timer = setTimeout(() => {
    timer = null;
    flushSave();
  }, DEBOUNCE_MS);
}

export async function flushSave() {
  if (timer) {
    clearTimeout(timer);
    timer = null;
  }
  if (pending.size === 0) return state === "error" ? false : true;

  const entries = [...pending.values()];
  pending.clear();
  setState("saving");

  try {
    for (const entry of entries) {
      await saveDraft(entry);
    }
    lastSavedAt = Date.now();
    lastError = null;

    if (pending.size > 0) {
      // A newer edit arrived while writing: keep saving.
      setState("saving");
      timer = setTimeout(() => {
        timer = null;
        flushSave();
      }, DEBOUNCE_MS);
    } else {
      setState("saved");
    }
    return true;
  } catch (error) {
    for (const entry of entries) {
      if (!pending.has(entry.exerciseId)) pending.set(entry.exerciseId, entry);
    }
    lastError = error;
    setState("error");
    return false;
  }
}

export function retrySave() {
  return flushSave();
}

/** Drop queued writes before a destructive reset or backup import. */
export function discardPending() {
  if (timer) clearTimeout(timer);
  timer = null;
  pending.clear();
  lastError = null;
  setState("idle");
}

export function getSaveState() {
  return { state, lastSavedAt, lastError };
}

export function installAutosaveLifecycle() {
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "hidden") flushSave();
  });
  window.addEventListener("pagehide", () => {
    flushSave();
  });
}

function setState(next) {
  state = next;
  window.dispatchEvent(
    new CustomEvent("cssls:savestatus", {
      detail: { state, lastSavedAt, error: lastError },
    })
  );
}
