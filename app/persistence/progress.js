import { clear, getAll, get, mutate, put } from "./db.js";
import { logActivity } from "./activity.js";

export function lessonProgressId(lessonId) {
  return `lesson:${lessonId}`;
}

export function exerciseProgressId(exerciseId) {
  return `exercise:${exerciseId}`;
}

export function challengeProgressId(challengeId) {
  return `challenge:${challengeId}`;
}

export async function getProgress(id) {
  return get("progress", id);
}

export async function getProgressRecords() {
  return getAll("progress");
}

export async function getProgressMap() {
  const records = await getProgressRecords();
  const map = {};
  for (const record of records) map[record.id] = record;
  return map;
}

export async function markLessonComplete(lesson) {
  const id = lessonProgressId(lesson.id);
  let previous = null;
  const record = await mutate("progress", id, (current) => {
    previous = current;
    const now = Date.now();
    return {
      id,
      kind: "lesson",
      refId: lesson.id,
      moduleId: lesson.moduleId,
      status: "completed",
      readingPercent: 100,
      firstCompletedAt: current?.firstCompletedAt ?? now,
      activeMs: current?.activeMs ?? 0,
      updatedAt: now,
    };
  });

  if (previous?.status !== "completed") {
    await logActivity("lessonCompleted", { refId: lesson.id, title: lesson.title });
  }
  return record;
}

export async function saveLessonReading(lesson, percent) {
  const id = lessonProgressId(lesson.id);
  return mutate("progress", id, (previous) => {
    if (previous?.status === "completed") return previous;
    const value = Math.min(
      100,
      Math.max(previous?.readingPercent ?? 0, Math.round(Number(percent) || 0))
    );
    return {
      id,
      kind: "lesson",
      refId: lesson.id,
      moduleId: lesson.moduleId,
      status: "in-progress",
      readingPercent: value,
      firstCompletedAt: previous?.firstCompletedAt ?? null,
      activeMs: previous?.activeMs ?? 0,
      updatedAt: Date.now(),
    };
  });
}

export async function updateExerciseProgress(exercise, patch = {}) {
  const id = exerciseProgressId(exercise.id);
  return mutate("progress", id, (current) => ({
    ...baseExerciseProgress(exercise),
    ...current,
    ...patch,
    id,
    kind: "exercise",
    refId: exercise.id,
    moduleId: exercise.moduleId,
    updatedAt: Date.now(),
  }));
}

export async function recordHint(exercise, hintIndex) {
  const id = exerciseProgressId(exercise.id);
  return mutate("progress", id, (current) => {
    const previous = { ...baseExerciseProgress(exercise), ...current };
    const set = new Set(previous.hintsRevealed ?? []);
    set.add(hintIndex);
    return {
      ...previous,
      hintsRevealed: [...set].sort((a, b) => a - b),
      updatedAt: Date.now(),
    };
  });
}

export async function markSolutionSeen(exercise) {
  return updateExerciseProgress(exercise, { solutionSeen: true });
}

export async function recordAttempt(exercise, result) {
  const now = Date.now();
  const id = exerciseProgressId(exercise.id);
  let previous = null;
  const record = await mutate("progress", id, (current) => {
    previous = { ...baseExerciseProgress(exercise), ...current };
    const attempts = (previous.attempts ?? 0) + 1;
    const score = Number(result.score ?? 0);
    const passed = Boolean(result.passed);
    const snapshot = resultSnapshot(result);
    return {
      ...previous,
      status: passed ? "completed" : previous.status,
      attempts,
      lastScore: score,
      bestScore: Math.max(previous.bestScore ?? 0, score),
      firstCompletedAt:
        passed && !previous.firstCompletedAt ? now : previous.firstCompletedAt ?? null,
      lastResult: snapshot,
      bestResult:
        passed && (!previous.bestResult || score >= (previous.bestScore ?? 0))
          ? snapshot
          : previous.bestResult ?? null,
      updatedAt: now,
    };
  });

  await put("attempts", {
    exerciseId: exercise.id,
    moduleId: exercise.moduleId,
    at: now,
    passed: Boolean(result.passed),
    score: Number(result.score ?? 0),
    requirements: (result.requirements ?? []).map((item) => ({
      id: item.id,
      passed: Boolean(item.passed),
    })),
  });

  await logActivity(result.passed ? "exercisePassed" : "exerciseAttempt", {
    refId: exercise.id,
    title: exercise.title,
  });

  return record;
}

export async function getAttempts(exerciseId, limit = 6) {
  const all = await getAll("attempts");
  return all
    .filter((attempt) => attempt.exerciseId === exerciseId)
    .sort((a, b) => b.at - a.at)
    .slice(0, limit);
}

export async function getRecentAttempts(limit = 10) {
  const all = await getAll("attempts");
  return all.sort((a, b) => b.at - a.at).slice(0, limit);
}

export async function getAttemptCount() {
  const all = await getAll("attempts");
  return all.length;
}

export async function updateChallengeProgress(challenge, patch = {}) {
  const id = challengeProgressId(challenge.id);
  return mutate("progress", id, (current) => ({
    ...baseChallengeProgress(challenge),
    ...current,
    ...patch,
    id,
    kind: "challenge",
    refId: challenge.id,
    track: challenge.track ?? current?.track,
    updatedAt: Date.now(),
  }));
}

export async function recordChallengeHint(challenge, hintIndex) {
  const id = challengeProgressId(challenge.id);
  return mutate("progress", id, (current) => {
    const previous = { ...baseChallengeProgress(challenge), ...current };
    const set = new Set(previous.hintsRevealed ?? []);
    set.add(hintIndex);
    return {
      ...previous,
      hintsRevealed: [...set].sort((a, b) => a - b),
      updatedAt: Date.now(),
    };
  });
}

export async function markChallengeSolutionSeen(challenge) {
  return updateChallengeProgress(challenge, { solutionSeen: true });
}

export async function recordChallengeAttempt(challenge, result) {
  const now = Date.now();
  const id = challengeProgressId(challenge.id);
  const record = await mutate("progress", id, (current) => {
    const previous = { ...baseChallengeProgress(challenge), ...current };
    const attempts = (previous.attempts ?? 0) + 1;
    const score = Number(result.score ?? 0);
    const passed = Boolean(result.passed);
    const snapshot = resultSnapshot(result);
    return {
      ...previous,
      status: passed ? "completed" : previous.status,
      attempts,
      lastScore: score,
      bestScore: Math.max(previous.bestScore ?? 0, score),
      firstCompletedAt:
        passed && !previous.firstCompletedAt ? now : previous.firstCompletedAt ?? null,
      lastResult: snapshot,
      bestResult:
        passed && (!previous.bestResult || score >= (previous.bestScore ?? 0))
          ? snapshot
          : previous.bestResult ?? null,
      updatedAt: now,
    };
  });

  await put("attempts", {
    challengeId: challenge.id,
    moduleId: challenge.relatedLessons?.[0]?.slice(0, 3) ?? null,
    at: now,
    passed: Boolean(result.passed),
    score: Number(result.score ?? 0),
    requirements: (result.requirements ?? []).map((item) => ({
      id: item.id,
      passed: Boolean(item.passed),
    })),
  });

  await logActivity(result.passed ? "challengePassed" : "challengeAttempt", {
    refId: challenge.id,
    title: challenge.title,
  });

  return record;
}

export async function getChallengeAttempts(challengeId, limit = 40) {
  const all = await getAll("attempts");
  return all
    .filter((attempt) => attempt.challengeId === challengeId)
    .sort((a, b) => b.at - a.at)
    .slice(0, limit);
}

/** Adds active milliseconds without losing concurrent completion updates. */
export async function addActiveTime(kind, refId, deltaMs) {
  if (!["lesson", "exercise", "challenge"].includes(kind) || !refId) return null;
  const delta = Math.max(0, Math.round(Number(deltaMs) || 0));
  if (delta < 1000) return null;
  const id = `${kind}:${refId}`;
  return mutate("progress", id, (current) => ({
    ...(current ?? { id, kind, refId, status: "in-progress", activeMs: 0 }),
    activeMs: (current?.activeMs ?? 0) + delta,
    updatedAt: Date.now(),
  }));
}

export async function clearProgressData() {
  return clear(["progress", "attempts", "activity"]);
}

function baseExerciseProgress(exercise) {
  return {
    id: exerciseProgressId(exercise.id),
    kind: "exercise",
    refId: exercise.id,
    moduleId: exercise.moduleId,
    status: "in-progress",
    attempts: 0,
    bestScore: 0,
    lastScore: 0,
    hintsRevealed: [],
    solutionSeen: false,
    firstCompletedAt: null,
    lastResult: null,
    bestResult: null,
    activeMs: 0,
  };
}

function baseChallengeProgress(challenge) {
  return {
    id: challengeProgressId(challenge.id),
    kind: "challenge",
    refId: challenge.id,
    track: challenge.track,
    status: "in-progress",
    attempts: 0,
    bestScore: 0,
    lastScore: 0,
    hintsRevealed: [],
    solutionSeen: false,
    checklist: [],
    firstCompletedAt: null,
    lastResult: null,
    bestResult: null,
    activeMs: 0,
  };
}

function resultSnapshot(result) {
  return {
    passed: Boolean(result.passed),
    score: Number(result.score ?? 0),
    requirements: (result.requirements ?? []).map((item) => ({
      id: item.id,
      passed: Boolean(item.passed),
      reason: item.reason ?? (item.passed ? "passed" : "check-error"),
      measured: item.measured ?? null,
      expected: item.expected ?? null,
      params: item.params ?? null,
    })),
  };
}
