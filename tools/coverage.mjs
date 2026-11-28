/**
 * Coverage and duplicate gate for the curriculum. Read-only.
 * Usage: node tools/coverage.mjs
 *
 * Fails when a lesson has no exercise, an exercise is not attached to its
 * lesson, a title/prompt is duplicated, a solution is empty, or a reference
 * link is broken. Target counts are reported as warnings until the release
 * gate is reached.
 */

import { promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const TARGETS = { modules: 28, lessons: 84, exercises: 224, challenges: 26, reference: 180 };

export async function checkCoverage(root = ROOT) {
  const manifest = JSON.parse(await fs.readFile(path.join(root, "content/manifest.json"), "utf8"));
  const modules = [];
  const lessons = [];
  const exercises = [];
  const challenges = [];
  const reference = [];

  for (const entry of manifest.modules ?? []) {
    const data = JSON.parse(await fs.readFile(path.join(root, entry.file), "utf8"));
    modules.push(data.module);
    lessons.push(...(data.lessons ?? []));
  }
  for (const entry of manifest.exerciseFiles ?? []) {
    const data = JSON.parse(await fs.readFile(path.join(root, entry.file), "utf8"));
    exercises.push(...(data.exercises ?? []));
  }
  for (const entry of manifest.challenges ?? []) {
    if (!entry.file) continue;
    const data = JSON.parse(await fs.readFile(path.join(root, entry.file), "utf8"));
    challenges.push(...(data.challenges ?? []));
  }
  for (const entry of manifest.reference ?? []) {
    if (!entry.file) continue;
    const data = JSON.parse(await fs.readFile(path.join(root, entry.file), "utf8"));
    reference.push(...(data.entries ?? []));
  }

  const errors = [];
  const warnings = [];
  const lessonMap = new Map(lessons.map((lesson) => [lesson.id, lesson]));
  const exerciseMap = new Map(exercises.map((exercise) => [exercise.id, exercise]));
  const referenceIds = new Set(reference.map((entry) => entry.id));

  const modulesWithoutLessons = modules.filter(
    (module) => !lessons.some((lesson) => lesson.moduleId === module.id)
  );
  for (const module of modulesWithoutLessons) {
    errors.push(`module ${module.id} has no lessons`);
  }

  const lessonsWithoutExercises = lessons.filter(
    (lesson) => !(lesson.exerciseIds ?? []).length
  );
  for (const lesson of lessonsWithoutExercises) {
    errors.push(`lesson ${lesson.id} has no exercises`);
  }

  for (const exercise of exercises) {
    const lesson = lessonMap.get(exercise.lessonId);
    if (!lesson) {
      errors.push(`exercise ${exercise.id} references unknown lesson ${exercise.lessonId}`);
      continue;
    }
    if (!(lesson.exerciseIds ?? []).includes(exercise.id)) {
      errors.push(`exercise ${exercise.id} is not listed in ${lesson.id}.exerciseIds`);
    }
    if (!exercise.solution?.css?.trim()) {
      errors.push(`exercise ${exercise.id} has an empty solution`);
    }
    if (normalize(exercise.css) === normalize(exercise.solution?.css)) {
      errors.push(`exercise ${exercise.id} starter and solution are identical`);
    }
    if (!exercise.requirements?.length) {
      errors.push(`exercise ${exercise.id} has no requirements`);
    }
  }

  for (const lesson of lessons) {
    for (const id of lesson.exerciseIds ?? []) {
      if (!exerciseMap.has(id)) errors.push(`lesson ${lesson.id} references unknown exercise ${id}`);
    }
  }

  const challengeIds = new Set(challenges.map((challenge) => challenge.id));
  for (const challenge of challenges) {
    if (!/^ch-\d{2}$/.test(String(challenge.id))) {
      errors.push(`challenge ${challenge.id} has an invalid id`);
    }
    for (const prerequisite of challenge.prerequisites ?? []) {
      if (!challengeIds.has(prerequisite)) {
        errors.push(`challenge ${challenge.id} references unknown prerequisite ${prerequisite}`);
      }
      if (prerequisite === challenge.id) {
        errors.push(`challenge ${challenge.id} cannot require itself`);
      }
    }
    for (const lessonId of challenge.relatedLessons ?? []) {
      if (!lessonMap.has(lessonId)) {
        errors.push(`challenge ${challenge.id} references unknown lesson ${lessonId}`);
      }
    }
    const starterCss = (challenge.files ?? []).find((file) => file.type === "css")?.content ?? "";
    if (!challenge.solution?.css?.trim()) {
      errors.push(`challenge ${challenge.id} has an empty solution`);
    }
    if (normalize(starterCss) === normalize(challenge.solution?.css)) {
      errors.push(`challenge ${challenge.id} starter and solution CSS are identical`);
    }
    if (!challenge.requirements?.length) {
      errors.push(`challenge ${challenge.id} has no requirements`);
    }
  }

  const duplicateChallengeTitle = duplicates(challenges, (challenge) =>
    normalize(challenge.title?.es)
  );
  const duplicateChallengePrompt = duplicates(challenges, (challenge) =>
    normalize(challenge.prompt?.es)
  );
  for (const [value, ids] of duplicateChallengeTitle) {
    errors.push(`duplicate challenge title "${value}": ${ids.join(", ")}`);
  }
  for (const [value, ids] of duplicateChallengePrompt) {
    errors.push(`duplicate challenge prompt "${value}": ${ids.join(", ")}`);
  }

  for (const entry of reference) {
    for (const related of entry.related ?? []) {
      if (!referenceIds.has(related)) {
        errors.push(`reference ${entry.id} has unknown related entry ${related}`);
      }
    }
    for (const lessonId of entry.lessons ?? []) {
      if (!lessonMap.has(lessonId)) {
        errors.push(`reference ${entry.id} has unknown lesson ${lessonId}`);
      }
    }
  }

  const duplicateTitle = duplicates(exercises, (exercise) => normalize(exercise.title?.es));
  const duplicatePrompt = duplicates(exercises, (exercise) => normalize(exercise.prompt?.es));
  for (const [value, ids] of duplicateTitle) errors.push(`duplicate exercise title "${value}": ${ids.join(", ")}`);
  for (const [value, ids] of duplicatePrompt) errors.push(`duplicate exercise prompt "${value}": ${ids.join(", ")}`);

  const duplicateSolution = duplicates(exercises, (exercise) => normalize(exercise.solution?.css));
  for (const [value, ids] of duplicateSolution) {
    if (value) warnings.push(`identical solution CSS in ${ids.join(", ")}`);
  }

  const families = {};
  for (const exercise of exercises) families[exercise.family] = (families[exercise.family] ?? 0) + 1;

  const byModule = modules
    .sort((a, b) => (a.order ?? 0) - (b.order ?? 0))
    .map((module) => ({
      id: module.id,
      lessons: lessons.filter((lesson) => lesson.moduleId === module.id).length,
      exercises: exercises.filter((exercise) => exercise.moduleId === module.id).length,
    }));

  for (const [key, target] of Object.entries(TARGETS)) {
    const actual =
      key === "reference"
        ? reference.length
        : key === "exercises"
          ? exercises.length
          : key === "challenges"
            ? challenges.length
            : key === "lessons"
              ? lessons.length
              : modules.length;
    if (actual < target) warnings.push(`${key}: ${actual}/${target}`);
  }

  return {
    errors,
    warnings,
    counts: {
      modules: modules.length,
      lessons: lessons.length,
      exercises: exercises.length,
      challenges: challenges.length,
      reference: reference.length,
    },
    lessonsWithoutExercises: lessonsWithoutExercises.map((lesson) => lesson.id),
    families,
    byModule,
    duplicateTitles: [...duplicateTitle.keys()],
    duplicatePrompts: [...duplicatePrompt.keys()],
  };
}

function duplicates(items, keyFn) {
  const map = new Map();
  for (const item of items) {
    const key = keyFn(item);
    if (!key) continue;
    const list = map.get(key) ?? [];
    list.push(item.id);
    map.set(key, list);
  }
  return new Map([...map].filter(([, ids]) => ids.length > 1));
}

function normalize(value) {
  return String(value ?? "")
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
}

async function main() {
  const result = await checkCoverage();
  console.log("CSS Learning Studio - coverage gate");
  console.log(
    `Modules ${result.counts.modules} | Lessons ${result.counts.lessons} | Exercises ${result.counts.exercises} | Challenges ${result.counts.challenges} | Reference ${result.counts.reference}`
  );
  console.log("");
  console.log("Module   Lessons  Exercises");
  console.log("---------------------------");
  for (const module of result.byModule) {
    console.log(`${module.id.padEnd(7)} ${String(module.lessons).padStart(7)} ${String(module.exercises).padStart(10)}`);
  }

  if (result.lessonsWithoutExercises.length) {
    console.log("");
    console.log(`Lessons without exercises (${result.lessonsWithoutExercises.length}): ${result.lessonsWithoutExercises.join(", ")}`);
  }

  if (result.errors.length) {
    console.log("");
    console.error(`Coverage failed with ${result.errors.length} error(s):`);
    for (const error of result.errors) console.error(`  - ${error}`);
    process.exitCode = 1;
  } else {
    console.log("");
    console.log("Coverage passed: every lesson has an exercise and every exercise is attached.");
  }

  if (result.warnings.length) {
    console.log("");
    for (const warning of result.warnings) console.log(`  warning: ${warning}`);
  }
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  main().catch((error) => {
    console.error(error);
    process.exitCode = 1;
  });
}
