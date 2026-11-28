import test from "node:test";
import assert from "node:assert/strict";
import { DB_VERSION } from "../../app/persistence/db.js";
import { MIGRATIONS, runMigrations } from "../../app/persistence/migrations.js";
import {
  BACKUP_FORMAT,
  BACKUP_VERSION,
  BackupError,
  MAX_BACKUP_BYTES,
  parseBackupText,
  serializeBackup,
  validateBackup,
} from "../../app/persistence/backup.js";
import { formatBytes } from "../../app/persistence/storage.js";
import { advanceActiveTime, createActiveTimeTracker } from "../../app/persistence/active-time.js";
import { computeOverview, studyStreaks } from "../../app/core/progress-calc.js";
import { formatDuration } from "../../app/i18n/i18n.js";

function validBackup() {
  return {
    format: BACKUP_FORMAT,
    version: BACKUP_VERSION,
    exportedAt: Date.UTC(2026, 10, 28, 12),
    schemaVersion: DB_VERSION,
    data: {
      progress: [
        {
          id: "lesson:m01-l01",
          kind: "lesson",
          refId: "m01-l01",
          status: "completed",
          updatedAt: Date.UTC(2026, 10, 28, 12),
          activeMs: 120000,
        },
      ],
      attempts: [],
      drafts: [],
      activity: [
        {
          id: 1,
          type: "lessonCompleted",
          refId: "m01-l01",
          title: { es: "Qué es CSS", en: "What CSS is" },
          detail: null,
          at: Date.UTC(2026, 10, 28, 12),
        },
      ],
      meta: [{ key: "schemaVersion", value: DB_VERSION }],
    },
    preferences: { lang: "en", theme: "dark" },
  };
}

test("database version matches the last registered migration", () => {
  assert.equal(DB_VERSION, 2);
  assert.equal(MIGRATIONS.at(-1).version, DB_VERSION);
});

test("version 2 migration adds the missing indexes", () => {
  const created = [];
  const stores = {
    progress: {
      indexNames: { contains: (name) => name === "kind" },
      createIndex: (name, keyPath, options) => created.push(["progress", name, keyPath, options]),
    },
    attempts: {
      indexNames: { contains: () => false },
      createIndex: (name, keyPath, options) => created.push(["attempts", name, keyPath, options]),
    },
  };
  const db = { version: 2, transaction: { objectStore: (name) => stores[name] } };
  runMigrations(db, 1, db.transaction);
  assert.deepEqual(created, [
    ["progress", "refId", "refId", { unique: false }],
    ["attempts", "challengeId", "challengeId", { unique: false }],
  ]);
});

test("a valid backup round-trips and reports counts", () => {
  const backup = validBackup();
  const summary = validateBackup(backup);
  assert.equal(summary.counts.progress, 1);
  assert.equal(summary.hasPreferences, true);
  const parsed = parseBackupText(serializeBackup(backup));
  assert.equal(parsed.summary.counts.progress, 1);
  assert.equal(parsed.backup.preferences.lang, "en");
});

test("backup validation rejects wrong formats and newer schemas", () => {
  const wrongFormat = validBackup();
  wrongFormat.format = "other-app";
  assert.throws(() => validateBackup(wrongFormat), (error) => error.code === "invalid-format");

  const newer = validBackup();
  newer.schemaVersion = DB_VERSION + 1;
  assert.throws(() => validateBackup(newer), (error) => error.code === "newer-schema-version");
});

test("backup validation rejects duplicate progress IDs and invalid scores", () => {
  const duplicate = validBackup();
  duplicate.data.progress.push({ ...duplicate.data.progress[0] });
  assert.throws(
    () => validateBackup(duplicate),
    (error) => error instanceof BackupError && error.code === "duplicate-progress-id"
  );

  const invalidScore = validBackup();
  invalidScore.data.progress[0].bestScore = 101;
  assert.throws(() => validateBackup(invalidScore), (error) => error.code === "invalid-score");
});

test("oversized backup text is rejected before JSON parsing", () => {
  assert.throws(
    () => parseBackupText(" ".repeat(MAX_BACKUP_BYTES + 1)),
    (error) => error.code === "too-large"
  );
});

test("storage sizes format consistently", () => {
  assert.equal(formatBytes(512), "512 B");
  assert.equal(formatBytes(1536), "1.5 KB");
  assert.equal(formatBytes(10 * 1024 * 1024), "10 MB");
  assert.equal(formatBytes(Number.NaN), "—");
});

test("active time counts an activity window but not a long idle gap", () => {
  assert.deepEqual(
    advanceActiveTime({ now: 100000, lastActivity: 90000, countedUntil: 90000 }),
    { delta: 10000, countedUntil: 100000 }
  );
  assert.deepEqual(
    advanceActiveTime({ now: 200000, lastActivity: 90000, countedUntil: 150000 }),
    { delta: 0, countedUntil: 150000 }
  );
  assert.deepEqual(
    advanceActiveTime({
      now: 100000,
      lastActivity: 90000,
      countedUntil: 90000,
      visible: false,
    }),
    { delta: 0, countedUntil: 90000 }
  );
});

test("active-time tracker sends structured deltas to its save callback", async () => {
  let time = 0;
  const saved = [];
  const tracker = createActiveTimeTracker({
    now: () => time,
    save: (value) => saved.push(value),
  });
  tracker.setTarget({ kind: "lesson", id: "m01-l01" });
  time = 5000;
  tracker.touch();
  time = 15000;
  await tracker.flush();
  assert.deepEqual(saved, [{ kind: "lesson", refId: "m01-l01", deltaMs: 15000 }]);
});

test("study streaks use consecutive local calendar days", () => {
  const at = (day, hour = 12) => new Date(2026, 10, day, hour).getTime();
  const activities = [{ at: at(26) }, { at: at(27) }, { at: at(28) }];
  assert.deepEqual(studyStreaks(activities, at(28, 20)), {
    current: 3,
    best: 3,
    totalDays: 3,
  });
  assert.deepEqual(studyStreaks([{ at: at(27) }], at(28, 20)), {
    current: 1,
    best: 1,
    totalDays: 1,
  });
  assert.deepEqual(studyStreaks([{ at: at(26) }, { at: at(24) }], at(28, 20)), {
    current: 0,
    best: 1,
    totalDays: 2,
  });
});

test("overview includes challenges when supplied", () => {
  const progress = {
    "lesson:m01-l01": { status: "completed" },
    "exercise:ex-01": { status: "completed" },
    "challenge:ch-01": { status: "completed" },
  };
  const overview = computeOverview({
    lessonIds: ["m01-l01"],
    exerciseIds: ["ex-01"],
    challengeIds: ["ch-01", "ch-02"],
    progress,
  });
  assert.equal(overview.done, 3);
  assert.equal(overview.total, 4);
  assert.equal(overview.challengesDone, 1);
  assert.equal(overview.percent, 75);
});

test("durations are compact and human readable", () => {
  assert.equal(formatDuration(45000), "45 s");
  assert.equal(formatDuration(90000), "1 min 30 s");
  assert.equal(formatDuration(3660000), "1 h 1 min");
});
