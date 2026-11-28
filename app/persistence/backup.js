/**
 * Local JSON backup for IndexedDB data and preferences. Nothing is uploaded.
 * Imports are validated before a single replacement transaction runs.
 */

import { DB_VERSION, getAll, openDb } from "./db.js";
import { getPreferences, replacePreferences, sanitizePreferences } from "./preferences.js";
import { discardPending } from "./autosave.js";

export const BACKUP_FORMAT = "cssls-backup";
export const BACKUP_VERSION = 1;
export const MAX_BACKUP_BYTES = 10 * 1024 * 1024;

const STORE_LIMITS = Object.freeze({
  progress: 5000,
  attempts: 50000,
  drafts: 2000,
  activity: 10000,
  meta: 200,
});

const DATA_STORES = Object.keys(STORE_LIMITS);

export class BackupError extends Error {
  constructor(code, message = code) {
    super(message);
    this.name = "BackupError";
    this.code = code;
  }
}

export async function createBackup({ includePreferences = true } = {}) {
  const [progress, attempts, drafts, activity, meta] = await Promise.all(
    DATA_STORES.map((store) => getAll(store))
  );

  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: Date.now(),
    schemaVersion: DB_VERSION,
    data: { progress, attempts, drafts, activity, meta },
    preferences: includePreferences ? getPreferences() : null,
  };
}

export function validateBackup(value) {
  if (!isPlainObject(value)) fail("invalid-root");
  if (value.format !== BACKUP_FORMAT) fail("invalid-format");
  if (value.version !== BACKUP_VERSION) fail("unsupported-version");
  if (!Number.isInteger(value.schemaVersion) || value.schemaVersion < 1) {
    fail("invalid-schema-version");
  }
  if (value.schemaVersion > DB_VERSION) fail("newer-schema-version");
  if (!isPlainObject(value.data)) fail("invalid-data");

  const counts = {};
  for (const store of DATA_STORES) {
    const records = value.data[store];
    if (!Array.isArray(records)) fail(`invalid-${store}`);
    if (records.length > STORE_LIMITS[store]) fail(`too-many-${store}`);
    counts[store] = records.length;
  }

  validateProgress(value.data.progress);
  validateAttempts(value.data.attempts);
  validateDrafts(value.data.drafts);
  validateActivity(value.data.activity);
  validateMeta(value.data.meta);

  const preferences =
    value.preferences === null || value.preferences === undefined
      ? null
      : sanitizePreferences(value.preferences);

  return {
    counts,
    exportedAt: Number.isFinite(value.exportedAt) ? value.exportedAt : null,
    schemaVersion: value.schemaVersion,
    hasPreferences: preferences !== null,
  };
}

export function parseBackupText(text) {
  if (typeof text !== "string") fail("invalid-text");
  if (new TextEncoder().encode(text).byteLength > MAX_BACKUP_BYTES) fail("too-large");

  let parsed;
  try {
    parsed = JSON.parse(text);
  } catch {
    fail("invalid-json");
  }

  const summary = validateBackup(parsed);
  return { backup: parsed, summary };
}

export function serializeBackup(backup) {
  validateBackup(backup);
  return JSON.stringify(backup, null, 2);
}

export async function downloadBackup() {
  const backup = await createBackup();
  const text = serializeBackup(backup);
  const blob = new Blob([text], { type: "application/json;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  const date = new Date().toISOString().slice(0, 10);
  link.href = url;
  link.download = `cssls-backup-${date}.json`;
  link.hidden = true;
  document.body.append(link);
  link.click();
  link.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
  return validateBackup(backup);
}

/**
 * Replace all local data after validation. Preferences are written first so a
 * localStorage failure cannot leave IndexedDB half-imported; they are rolled
 * back if the database transaction fails.
 */
export async function importBackup(
  backup,
  { replace = true, includePreferences = true } = {}
) {
  const summary = validateBackup(backup);
  discardPending();

  const previousPreferences = getPreferences();
  const shouldWritePreferences = includePreferences && backup.preferences != null;
  if (shouldWritePreferences && !replacePreferences(backup.preferences)) {
    replacePreferences(previousPreferences);
    fail("preferences-unavailable");
  }

  try {
    const db = await openDb();
    await new Promise((resolve, reject) => {
      const tx = db.transaction(DATA_STORES, "readwrite");
      for (const store of DATA_STORES) {
        const target = tx.objectStore(store);
        if (replace) target.clear();
        for (const record of backup.data[store]) {
          if (store === "meta" && record?.key === "schemaVersion") continue;
          target.put(record);
        }
      }
      tx.objectStore("meta").put({ key: "schemaVersion", value: DB_VERSION });
      tx.oncomplete = resolve;
      tx.onerror = () => reject(tx.error);
      tx.onabort = () => reject(tx.error ?? new Error("Transaction aborted"));
    });
  } catch (error) {
    if (shouldWritePreferences) replacePreferences(previousPreferences);
    throw error;
  }

  if (typeof window !== "undefined") {
    window.dispatchEvent(new CustomEvent("cssls:progresschange"));
  }
  return summary;
}

function validateProgress(records) {
  const ids = new Set();
  for (const record of records) {
    if (!isPlainObject(record)) fail("invalid-progress");
    if (typeof record.id !== "string" || !record.id) fail("invalid-progress-id");
    if (ids.has(record.id)) fail("duplicate-progress-id");
    ids.add(record.id);
    if (!["lesson", "exercise", "challenge"].includes(record.kind)) {
      fail("invalid-progress-kind");
    }
    if (typeof record.refId !== "string" || !record.refId) fail("invalid-progress-ref");
    if (!["in-progress", "completed"].includes(record.status)) fail("invalid-progress-status");
    if (!isFiniteNumber(record.updatedAt)) fail("invalid-progress-date");
    if (record.activeMs !== undefined && (!isFiniteNumber(record.activeMs) || record.activeMs < 0)) {
      fail("invalid-active-time");
    }
    for (const key of ["bestScore", "lastScore"]) {
      if (record[key] !== undefined && (!isFiniteNumber(record[key]) || record[key] < 0 || record[key] > 100)) {
        fail("invalid-score");
      }
    }
    if (record.attempts !== undefined && (!Number.isInteger(record.attempts) || record.attempts < 0)) {
      fail("invalid-attempt-count");
    }
    for (const key of ["hintsRevealed", "checklist"]) {
      if (record[key] !== undefined) validateIndexArray(record[key], `invalid-${key}`);
    }
  }
}

function validateAttempts(records) {
  const ids = new Set();
  for (const record of records) {
    if (!isPlainObject(record)) fail("invalid-attempt");
    if (record.id !== undefined && (typeof record.id !== "number" && typeof record.id !== "string")) {
      fail("invalid-attempt-id");
    }
    if (record.id !== undefined) {
      if (ids.has(record.id)) fail("duplicate-attempt-id");
      ids.add(record.id);
    }
    if (!isFiniteNumber(record.at)) fail("invalid-attempt-date");
    if (typeof record.passed !== "boolean") fail("invalid-attempt-result");
    if (!isFiniteNumber(record.score) || record.score < 0 || record.score > 100) {
      fail("invalid-attempt-score");
    }
    const ref = record.exerciseId ?? record.challengeId;
    if (typeof ref !== "string" || !ref) fail("invalid-attempt-ref");
    if (record.requirements !== undefined && !Array.isArray(record.requirements)) {
      fail("invalid-attempt-requirements");
    }
  }
}

function validateDrafts(records) {
  const ids = new Set();
  for (const record of records) {
    if (!isPlainObject(record)) fail("invalid-draft");
    if (typeof record.exerciseId !== "string" || !record.exerciseId) fail("invalid-draft-id");
    if (ids.has(record.exerciseId)) fail("duplicate-draft-id");
    ids.add(record.exerciseId);
    if (typeof record.css !== "string") fail("invalid-draft-css");
    if (record.html !== null && typeof record.html !== "string") fail("invalid-draft-html");
    if (!isFiniteNumber(record.updatedAt)) fail("invalid-draft-date");
  }
}

function validateActivity(records) {
  const ids = new Set();
  for (const record of records) {
    if (!isPlainObject(record)) fail("invalid-activity");
    if (record.id !== undefined && (typeof record.id !== "number" && typeof record.id !== "string")) {
      fail("invalid-activity-id");
    }
    if (record.id !== undefined) {
      if (ids.has(record.id)) fail("duplicate-activity-id");
      ids.add(record.id);
    }
    if (!isFiniteNumber(record.at)) fail("invalid-activity-date");
    if (typeof record.type !== "string" || !record.type) fail("invalid-activity-type");
    if (
      record.refId !== null &&
      record.refId !== undefined &&
      typeof record.refId !== "string"
    ) {
      fail("invalid-activity-refId");
    }
    for (const key of ["title", "detail"]) {
      const value = record[key];
      if (
        value !== null &&
        value !== undefined &&
        typeof value !== "string" &&
        !isBilingualText(value)
      ) {
        fail(`invalid-activity-${key}`);
      }
    }
  }
}

function validateMeta(records) {
  const keys = new Set();
  for (const record of records) {
    if (!isPlainObject(record)) fail("invalid-meta");
    if (typeof record.key !== "string" || !record.key) fail("invalid-meta-key");
    if (keys.has(record.key)) fail("duplicate-meta-key");
    keys.add(record.key);
  }
}

function validateIndexArray(value, code) {
  if (!Array.isArray(value) || value.some((item) => !Number.isInteger(item) || item < 0)) {
    fail(code);
  }
}

function isPlainObject(value) {
  return Boolean(value && typeof value === "object" && !Array.isArray(value));
}

function isBilingualText(value) {
  return (
    isPlainObject(value) &&
    typeof value.es === "string" &&
    typeof value.en === "string" &&
    value.es.trim().length > 0 &&
    value.en.trim().length > 0
  );
}

function isFiniteNumber(value) {
  return typeof value === "number" && Number.isFinite(value);
}

function fail(code) {
  throw new BackupError(code);
}
