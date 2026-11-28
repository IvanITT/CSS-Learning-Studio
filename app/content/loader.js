/**
 * Loads the local JSON curriculum. All paths are relative to the project root
 * and served by the local server; nothing leaves the machine.
 */

import { recommendNext } from "../core/progress-calc.js";
import { buildSearchIndex } from "../search/search.js";

let cache = null;
let loading = null;

export async function loadContent() {
  if (cache) return cache;
  if (loading) return loading;

  loading = (async () => {
    const manifest = await fetchJson("content/manifest.json");
    if (!manifest || !Array.isArray(manifest.modules)) {
      throw new ContentError("invalid-manifest", "content/manifest.json is invalid");
    }

    const modules = [];
    const lessons = [];

    for (const entry of manifest.modules) {
      const data = await fetchJson(entry.file);
      if (!data?.module || !Array.isArray(data.lessons)) {
        throw new ContentError("invalid-module", entry.file);
      }
      modules.push(data.module);
      lessons.push(...data.lessons);
    }

    const exercises = [];
    for (const entry of manifest.exerciseFiles ?? []) {
      const data = await fetchJson(entry.file);
      if (!Array.isArray(data?.exercises)) {
        throw new ContentError("invalid-exercises", entry.file);
      }
      exercises.push(...data.exercises);
    }

    const challenges = [];
    for (const entry of manifest.challenges ?? []) {
      if (entry?.file) {
        const data = await fetchJson(entry.file);
        if (!Array.isArray(data?.challenges)) {
          throw new ContentError("invalid-challenges", entry.file);
        }
        challenges.push(...data.challenges);
      } else if (entry?.id) {
        challenges.push(entry);
      }
    }

    const reference = [];
    for (const entry of manifest.reference ?? []) {
      if (entry?.file) {
        const data = await fetchJson(entry.file);
        if (!Array.isArray(data?.entries)) {
          throw new ContentError("invalid-reference", entry.file);
        }
        reference.push(...data.entries);
      } else if (entry?.id) {
        // Accept inline entries for compatibility with small references.
        reference.push(entry);
      }
    }

    modules.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const moduleOrder = new Map(modules.map((module) => [module.id, module.order ?? 0]));
    lessons.sort(
      (a, b) =>
        (moduleOrder.get(a.moduleId) ?? 0) - (moduleOrder.get(b.moduleId) ?? 0) ||
        (a.order ?? 0) - (b.order ?? 0)
    );

    const moduleMap = new Map(modules.map((module) => [module.id, module]));
    const lessonMap = new Map(lessons.map((lesson) => [lesson.id, lesson]));
    const exerciseMap = new Map(exercises.map((exercise) => [exercise.id, exercise]));
    const challengeMap = new Map(challenges.map((challenge) => [challenge.id, challenge]));
    const referenceMap = new Map(reference.map((entry) => [entry.id, entry]));

    for (const lesson of lessons) {
      if (!moduleMap.has(lesson.moduleId)) {
        throw new ContentError("orphan-lesson", lesson.id);
      }
    }
    for (const exercise of exercises) {
      if (!lessonMap.has(exercise.lessonId) || !moduleMap.has(exercise.moduleId)) {
        throw new ContentError("orphan-exercise", exercise.id);
      }
    }

    const searchIndex = buildSearchIndex({
      modules,
      lessons,
      exercises,
      challenges,
      reference,
    });

    cache = {
      manifest,
      searchIndex,
      modules,
      lessons,
      exercises,
      challenges,
      reference,
      moduleMap,
      lessonMap,
      exerciseMap,
      challengeMap,
      referenceMap,
      counts: {
        modules: modules.length,
        lessons: lessons.length,
        exercises: exercises.length,
        challenges: challenges.length,
        reference: reference.length,
      },
      recommend: (progress) =>
        recommendNext({ modules, lessons, exercises, challenges, progress }),
      getModule: (id) => moduleMap.get(id) ?? null,
      getLesson: (id) => lessonMap.get(id) ?? null,
      getExercise: (id) => exerciseMap.get(id) ?? null,
      getChallenge: (id) => challengeMap.get(id) ?? null,
      getChallengeTrack: (track) =>
        challenges.filter((challenge) => challenge.track === track),
      getReference: (id) => referenceMap.get(id) ?? null,
      getRelatedReference: (entry) =>
        (entry?.related ?? [])
          .map((id) => referenceMap.get(id))
          .filter(Boolean),
      getLessonExercises: (lessonId) =>
        exercises.filter((exercise) => exercise.lessonId === lessonId),
      getModuleLessons: (moduleId) =>
        lessons
          .filter((lesson) => lesson.moduleId === moduleId)
          .sort((a, b) => (a.order ?? 0) - (b.order ?? 0)),
      getModuleExercises: (moduleId) =>
        exercises.filter((exercise) => exercise.moduleId === moduleId),
      getNeighbors: (lessonId) => {
        const index = lessons.findIndex((lesson) => lesson.id === lessonId);
        return {
          previous: index > 0 ? lessons[index - 1] : null,
          next: index >= 0 && index < lessons.length - 1 ? lessons[index + 1] : null,
        };
      },
    };

    return cache;
  })();

  try {
    return await loading;
  } finally {
    loading = null;
  }
}

export function getContent() {
  if (!cache) throw new Error("Content has not been loaded yet");
  return cache;
}

async function fetchJson(path) {
  const url = new URL(path, document.baseURI);
  const response = await fetch(url, { cache: "no-store" });
  if (!response.ok) {
    throw new ContentError("http-error", `${path} responded ${response.status}`);
  }
  try {
    return await response.json();
  } catch {
    throw new ContentError("invalid-json", path);
  }
}

export class ContentError extends Error {
  constructor(code, detail) {
    super(`Content error (${code})${detail ? `: ${detail}` : ""}`);
    this.name = "ContentError";
    this.code = code;
    this.detail = detail;
  }
}
