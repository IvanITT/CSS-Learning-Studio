/**
 * Pure progress calculations. No DOM, no storage: safe to unit test in Node.
 */

export function ratio(done, total) {
  if (!total) return 0;
  return Math.min(100, Math.max(0, Math.round((done / total) * 100)));
}

export function isComplete(progressMap, kind, refId) {
  const record = progressMap?.[`${kind}:${refId}`];
  return Boolean(record && record.status === "completed");
}

export function computeOverview({
  lessonIds = [],
  exerciseIds = [],
  challengeIds = [],
  progress = {},
}) {
  const lessonsDone = lessonIds.filter((id) => isComplete(progress, "lesson", id)).length;
  const exercisesDone = exerciseIds.filter((id) => isComplete(progress, "exercise", id)).length;
  const challengesDone = challengeIds.filter((id) => isComplete(progress, "challenge", id)).length;
  const total = lessonIds.length + exerciseIds.length + challengeIds.length;
  const done = lessonsDone + exercisesDone + challengesDone;

  return {
    lessonsDone,
    lessonsTotal: lessonIds.length,
    exercisesDone,
    exercisesTotal: exerciseIds.length,
    challengesDone,
    challengesTotal: challengeIds.length,
    done,
    total,
    percent: ratio(done, total),
  };
}

export function moduleOverview(module, lessons, exercises, progress) {
  const moduleLessons = lessons.filter((lesson) => lesson.moduleId === module.id);
  const moduleExercises = exercises.filter((exercise) => exercise.moduleId === module.id);
  const overview = computeOverview({
    lessonIds: moduleLessons.map((lesson) => lesson.id),
    exerciseIds: moduleExercises.map((exercise) => exercise.id),
    progress,
  });
  return { ...overview, lessons: moduleLessons, exercises: moduleExercises };
}

/**
 * Deterministic next step: first incomplete lesson in curriculum order, then
 * the first incomplete exercise linked to that lesson. Returns a review target
 * when everything available is complete.
 */
export function recommendNext({ modules, lessons, exercises, challenges = [], progress }) {
  const moduleOrder = new Map(modules.map((module, index) => [module.id, module.order ?? index]));
  const orderedLessons = [...lessons].sort((a, b) => {
    const moduleDiff = (moduleOrder.get(a.moduleId) ?? 0) - (moduleOrder.get(b.moduleId) ?? 0);
    if (moduleDiff !== 0) return moduleDiff;
    return (a.order ?? 0) - (b.order ?? 0);
  });
  const lessonMap = lessonsById(orderedLessons);

  const lesson =
    orderedLessons.find(
      (item) =>
        !isComplete(progress, "lesson", item.id) &&
        prerequisitesMet(item, lessonMap, progress)
    ) ??
    orderedLessons.find((item) => !isComplete(progress, "lesson", item.id));

  if (lesson) {
    const exercise = exercises.find(
      (item) =>
        item.lessonId === lesson.id && !isComplete(progress, "exercise", item.id)
    );
    return {
      kind: "lesson",
      id: lesson.id,
      lesson,
      exercise: exercise ?? null,
      exhausted: false,
    };
  }

  const exercise = exercises.find((item) => !isComplete(progress, "exercise", item.id));
  if (exercise) {
    return { kind: "exercise", id: exercise.id, lesson: null, exercise, exhausted: false };
  }

  const challengeMap = new Map(challenges.map((challenge) => [challenge.id, challenge]));
  const challenge =
    challenges.find(
      (item) => !isComplete(progress, "challenge", item.id) && challengePrerequisitesMet(item, challengeMap, progress)
    ) ?? challenges.find((item) => !isComplete(progress, "challenge", item.id));
  if (challenge) {
    return {
      kind: "challenge",
      id: challenge.id,
      lesson: null,
      exercise: null,
      challenge,
      exhausted: false,
    };
  }

  const reviewLesson = orderedLessons[0] ?? null;
  return {
    kind: "lesson",
    id: reviewLesson?.id ?? null,
    lesson: reviewLesson,
    exercise: null,
    exhausted: true,
  };
}

export function buildProgressMap(records) {
  const map = {};
  for (const record of records ?? []) {
    if (record?.id) map[record.id] = record;
  }
  return map;
}

export function lessonsById(lessons) {
  return new Map((lessons ?? []).map((lesson) => [lesson.id, lesson]));
}

export function prerequisitesMet(lesson, lessons, progress) {
  const prerequisites = lesson?.prerequisites ?? [];
  if (prerequisites.length === 0) return true;

  return prerequisites.every((id) => {
    const prerequisite = lessons instanceof Map ? lessons.get(id) : lessons?.[id];
    if (!prerequisite) return false;
    return isComplete(progress, "lesson", id);
  });
}

export function lessonIsUnlocked(lesson, lessons, progress) {
  return prerequisitesMet(lesson, lessons, progress);
}

export function challengePrerequisitesMet(challenge, challenges, progress) {
  const prerequisites = challenge?.prerequisites ?? [];
  if (prerequisites.length === 0) return true;
  const map = challenges instanceof Map ? challenges : new Map((challenges ?? []).map((item) => [item.id, item]));
  return prerequisites.every((id) => {
    const prerequisite = map.get(id);
    return Boolean(prerequisite && isComplete(progress, "challenge", id));
  });
}

export function courseTotals(modules, lessons, exercises) {
  return {
    modules: modules.length,
    lessons: lessons.length,
    exercises: exercises.length,
  };
}

/** Consecutive local calendar days with learning activity. */
export function studyStreaks(activities, now = Date.now()) {
  const days = new Set(
    (activities ?? [])
      .map((activity) => localDayNumber(activity?.at))
      .filter((day) => Number.isFinite(day))
  );
  const sorted = [...days].sort((a, b) => a - b);

  let best = 0;
  let run = 0;
  let previous = null;
  for (const day of sorted) {
    run = previous !== null && day === previous + 1 ? run + 1 : 1;
    best = Math.max(best, run);
    previous = day;
  }

  let current = 0;
  let cursor = localDayNumber(now);
  if (!days.has(cursor)) cursor -= 1;
  while (days.has(cursor)) {
    current += 1;
    cursor -= 1;
  }

  return { current, best, totalDays: days.size };
}

function localDayNumber(timestamp) {
  if (!Number.isFinite(timestamp)) return Number.NaN;
  const date = new Date(timestamp);
  return Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()) / 86_400_000;
}
