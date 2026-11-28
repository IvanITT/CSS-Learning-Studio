import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { promises as fs } from "node:fs";
import { validateContent } from "../../tools/validate-content.mjs";
import {
  buildSearchIndex,
  normalizeSearchText,
  searchIndex,
} from "../../app/search/search.js";
import { getRelatedEntries } from "../../app/content/related.js";
import {
  challengePrerequisitesMet,
  recommendNext,
} from "../../app/core/progress-calc.js";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));
const validation = await validateContent(ROOT);
const searchIndexData = buildSearchIndex({
  modules: validation.modules,
  lessons: validation.lessons,
  exercises: validation.exercises,
  challenges: validation.challenges,
  reference: validation.reference,
});
const content = {
  ...validation,
  searchIndex: searchIndexData,
  getModuleLessons: (moduleId) => validation.lessons.filter((lesson) => lesson.moduleId === moduleId),
  getModuleExercises: (moduleId) => validation.exercises.filter((exercise) => exercise.moduleId === moduleId),
  getLessonExercises: (lessonId) => validation.exercises.filter((exercise) => exercise.lessonId === lessonId),
};

test("search index covers every available resource type", () => {
  const counts = searchIndexData.reduce((result, entry) => {
    result[entry.type] = (result[entry.type] ?? 0) + 1;
    return result;
  }, {});
  assert.deepEqual(counts, {
    module: 28,
    lesson: 84,
    exercise: 224,
    challenge: 26,
    reference: 180,
  });
  assert.equal(searchIndexData.length, 542);
});

test("generated search-index.json matches the runtime builder", async () => {
  const raw = await fs.readFile(new URL("../../content/generated/search-index.json", import.meta.url), "utf8");
  const artifact = JSON.parse(raw);
  assert.equal(artifact.schemaVersion, 1);
  assert.deepEqual(artifact.entries, searchIndexData);
});

test("search normalizes accents and case", () => {
  assert.equal(normalizeSearchText("  Tipografía GRID  "), "tipografia grid");
  const result = searchIndex(searchIndexData, "tipografia");
  assert.ok(result.total > 0);
  assert.ok(result.results.length > 0);
});

test("search finds English and Spanish curriculum terms", () => {
  assert.ok(searchIndex(searchIndexData, "cascada").total > 0);
  assert.ok(searchIndex(searchIndexData, "cascade").total > 0);
  assert.ok(searchIndex(searchIndexData, "grid").total > 0);
});

test("search filters by type, module, difficulty and track", () => {
  const reference = searchIndex(searchIndexData, "display", { type: "reference" });
  assert.ok(reference.total > 0);
  assert.ok(reference.results.every((entry) => entry.type === "reference"));

  const flexbox = searchIndex(searchIndexData, "flex", { moduleId: "m13" });
  assert.ok(flexbox.total > 0);
  assert.ok(flexbox.results.every((entry) => entry.moduleId === "m13"));

  const advanced = searchIndex(searchIndexData, "", { difficulty: "advanced", limit: 100 });
  assert.ok(advanced.total > 0);
  assert.ok(advanced.results.every((entry) => entry.difficulty === "advanced"));

  const capstone = searchIndex(searchIndexData, "", { track: "capstone" });
  assert.equal(capstone.total, 1);
  assert.equal(capstone.results[0].type, "challenge");
});

test("empty search returns a limited browsable list", () => {
  const result = searchIndex(searchIndexData, "", { limit: 10 });
  assert.equal(result.total, 542);
  assert.equal(result.results.length, 10);
});

test("related content excludes the current item and respects the limit", () => {
  const lesson = validation.lessons.find((item) => item.id === "m13-l01");
  const related = getRelatedEntries(content, lesson, "lesson", 5);
  assert.equal(related.length, 5);
  assert.ok(related.every((entry) => !(entry.type === "lesson" && entry.id === lesson.id)));
  assert.ok(related.some((entry) => entry.type === "exercise" || entry.type === "reference" || entry.type === "challenge"));
});

test("continue-learning recommends a challenge after lessons and exercises", () => {
  const progress = {};
  for (const lesson of validation.lessons) progress[`lesson:${lesson.id}`] = { status: "completed" };
  for (const exercise of validation.exercises) progress[`exercise:${exercise.id}`] = { status: "completed" };
  const next = recommendNext({
    modules: validation.modules,
    lessons: validation.lessons,
    exercises: validation.exercises,
    challenges: validation.challenges,
    progress,
  });
  assert.equal(next.kind, "challenge");
  assert.equal(next.challenge.id, "ch-01");
});

test("challenge prerequisites gate recommendations", () => {
  const first = validation.challenges[0];
  const second = { id: "ch-test", prerequisites: [first.id] };
  const challenges = [...validation.challenges, second];
  assert.equal(challengePrerequisitesMet(second, challenges, {}), false);
  assert.equal(
    challengePrerequisitesMet(second, challenges, {
      [`challenge:${first.id}`]: { status: "completed" },
    }),
    true
  );
});
