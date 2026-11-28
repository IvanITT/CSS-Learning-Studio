import { getIndexEntry } from "../search/search.js";

const TYPE_ORDER = { module: 0, lesson: 1, exercise: 2, challenge: 3, reference: 4 };

export function getRelatedEntries(content, item, type, limit = 6) {
  if (!item || !content?.searchIndex) return [];
  const candidates = new Map();
  const add = (entryType, id, score) => {
    if (!id || (entryType === type && id === item.id)) return;
    const key = `${entryType}:${id}`;
    const previous = candidates.get(key);
    if (!previous || score > previous.score) candidates.set(key, { entryType, id, score });
  };

  if (type === "module") {
    for (const lesson of content.getModuleLessons(item.id)) add("lesson", lesson.id, 90);
    for (const exercise of content.getModuleExercises(item.id)) add("exercise", exercise.id, 80);
    for (const challenge of content.challenges) {
      if (challenge.relatedLessons?.some((id) => id.startsWith(`${item.id}-`))) {
        add("challenge", challenge.id, 70);
      }
    }
  }

  if (type === "lesson") {
    for (const id of item.relatedLessonIds ?? []) add("lesson", id, 95);
    for (const exercise of content.getLessonExercises(item.id)) add("exercise", exercise.id, 90);
    for (const entry of content.reference) {
      if (entry.lessons?.includes(item.id)) add("reference", entry.id, 75);
    }
    for (const challenge of content.challenges) {
      if (challenge.relatedLessons?.includes(item.id)) add("challenge", challenge.id, 70);
    }
  }

  if (type === "exercise") {
    add("lesson", item.lessonId, 100);
    for (const exercise of content.getLessonExercises(item.lessonId)) add("exercise", exercise.id, 85);
    for (const entry of content.reference) {
      if (entry.lessons?.includes(item.lessonId)) add("reference", entry.id, 70);
    }
    for (const challenge of content.challenges) {
      if (challenge.relatedLessons?.includes(item.lessonId)) add("challenge", challenge.id, 65);
    }
  }

  if (type === "challenge") {
    for (const id of item.relatedLessons ?? []) add("lesson", id, 95);
    for (const lessonId of item.relatedLessons ?? []) {
      for (const exercise of content.getLessonExercises(lessonId)) add("exercise", exercise.id, 80);
    }
    for (const entry of content.reference) {
      if (entry.lessons?.some((id) => item.relatedLessons?.includes(id))) {
        add("reference", entry.id, 70);
      }
    }
    for (const challenge of content.challenges) {
      if (challenge.id !== item.id && sharesTags(challenge, item)) add("challenge", challenge.id, 60);
    }
  }

  if (type === "reference") {
    for (const id of item.related ?? []) add("reference", id, 100);
    for (const id of item.lessons ?? []) add("lesson", id, 90);
    for (const lessonId of item.lessons ?? []) {
      for (const exercise of content.getLessonExercises(lessonId)) add("exercise", exercise.id, 75);
    }
    for (const challenge of content.challenges) {
      if (challenge.relatedLessons?.some((id) => item.lessons?.includes(id))) {
        add("challenge", challenge.id, 65);
      }
    }
  }

  const current = getIndexEntry(content.searchIndex, type, item.id);
  for (const entry of content.searchIndex) {
    if (entry.type === type && entry.id === item.id) continue;
    let score = 0;
    if (current?.moduleId && entry.moduleId === current.moduleId) score += 25;
    if (current?.lessonId && entry.lessonId === current.lessonId) score += 35;
    const shared = (current?.tags ?? []).filter((tag) => entry.tags?.includes(tag)).length;
    score += shared * 8;
    if (score > 0) add(entry.type, entry.id, score);
  }

  return [...candidates.values()]
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      return (TYPE_ORDER[a.entryType] ?? 99) - (TYPE_ORDER[b.entryType] ?? 99);
    })
    .slice(0, Math.max(0, Number(limit) || 0))
    .map(({ entryType, id }) => getIndexEntry(content.searchIndex, entryType, id))
    .filter(Boolean);
}

function sharesTags(a, b) {
  const left = new Set([...(a.tags ?? []), ...(a.concepts ?? [])]);
  return [...(b.tags ?? []), ...(b.concepts ?? [])].some((tag) => left.has(tag));
}
