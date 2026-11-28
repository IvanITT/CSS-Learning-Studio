import test from "node:test";
import assert from "node:assert/strict";
import {
  ratio,
  computeOverview,
  recommendNext,
  moduleOverview,
  isComplete,
  buildProgressMap,
  prerequisitesMet,
  lessonIsUnlocked,
  lessonsById,
} from "../../app/core/progress-calc.js";

const lessons = [
  { id: "m01-l01", moduleId: "m01", order: 1 },
  { id: "m01-l02", moduleId: "m01", order: 2 },
];
const exercises = [
  { id: "ex-m01-l01-01", moduleId: "m01", lessonId: "m01-l01" },
  { id: "ex-m01-l02-01", moduleId: "m01", lessonId: "m01-l02" },
];
const modules = [{ id: "m01", order: 1 }];
const progress = {
  "lesson:m01-l01": { id: "lesson:m01-l01", kind: "lesson", refId: "m01-l01", status: "completed" },
  "exercise:ex-m01-l01-01": {
    id: "exercise:ex-m01-l01-01",
    kind: "exercise",
    refId: "ex-m01-l01-01",
    status: "completed",
  },
};

test("ratio handles zero totals", () => {
  assert.equal(ratio(0, 0), 0);
  assert.equal(ratio(1, 2), 50);
  assert.equal(ratio(2, 1), 100);
});

test("computes an overview from progress records", () => {
  const overview = computeOverview({
    lessonIds: lessons.map((lesson) => lesson.id),
    exerciseIds: exercises.map((exercise) => exercise.id),
    progress,
  });
  assert.equal(overview.lessonsDone, 1);
  assert.equal(overview.exercisesDone, 1);
  assert.equal(overview.done, 2);
  assert.equal(overview.total, 4);
  assert.equal(overview.percent, 50);
});

test("detects completion by kind and id", () => {
  assert.equal(isComplete(progress, "lesson", "m01-l01"), true);
  assert.equal(isComplete(progress, "lesson", "m01-l02"), false);
  assert.equal(isComplete(progress, "exercise", "ex-m01-l01-01"), true);
});

test("recommends the first incomplete lesson and its exercise", () => {
  const next = recommendNext({ modules, lessons, exercises, progress });
  assert.equal(next.kind, "lesson");
  assert.equal(next.id, "m01-l02");
  assert.equal(next.exercise?.id, "ex-m01-l02-01");
  assert.equal(next.exhausted, false);
});

test("recommends an exercise when lessons are complete", () => {
  const allLessons = {
    ...progress,
    "lesson:m01-l02": { id: "lesson:m01-l02", kind: "lesson", refId: "m01-l02", status: "completed" },
  };
  const next = recommendNext({ modules, lessons, exercises, progress: allLessons });
  assert.equal(next.kind, "exercise");
  assert.equal(next.id, "ex-m01-l02-01");
});

test("reports exhaustion when all content is complete", () => {
  const complete = {
    ...progress,
    "lesson:m01-l02": { id: "lesson:m01-l02", kind: "lesson", refId: "m01-l02", status: "completed" },
    "exercise:ex-m01-l02-01": {
      id: "exercise:ex-m01-l02-01",
      kind: "exercise",
      refId: "ex-m01-l02-01",
      status: "completed",
    },
  };
  const next = recommendNext({ modules, lessons, exercises, progress: complete });
  assert.equal(next.exhausted, true);
});

test("computes module overview", () => {
  const stats = moduleOverview(modules[0], lessons, exercises, progress);
  assert.equal(stats.lessonsTotal, 2);
  assert.equal(stats.exercisesTotal, 2);
  assert.equal(stats.done, 2);
  assert.equal(stats.percent, 50);
});

test("builds a progress map keyed by id", () => {
  const map = buildProgressMap([{ id: "lesson:m01-l01", status: "completed" }]);
  assert.equal(map["lesson:m01-l01"].status, "completed");
});

test("prerequisites unlock lessons in order", () => {
  const chain = [
    { id: "a", prerequisites: [] },
    { id: "b", prerequisites: ["a"] },
    { id: "c", prerequisites: ["b"] },
  ];
  const map = lessonsById(chain);
  assert.equal(prerequisitesMet(chain[0], map, {}), true);
  assert.equal(lessonIsUnlocked(chain[1], map, {}), false);
  assert.equal(
    lessonIsUnlocked(chain[1], map, {
      "lesson:a": { id: "lesson:a", kind: "lesson", status: "completed" },
    }),
    true
  );
  assert.equal(
    lessonIsUnlocked(chain[2], map, {
      "lesson:a": { id: "lesson:a", kind: "lesson", status: "completed" },
    }),
    false
  );
});

test("recommendation skips blocked lessons until prerequisites are met", () => {
  const chained = [
    { id: "m01-l01", moduleId: "m01", order: 1, prerequisites: [] },
    { id: "m01-l02", moduleId: "m01", order: 2, prerequisites: ["m01-l01"] },
    { id: "m02-l01", moduleId: "m02", order: 1, prerequisites: ["m01-l02"] },
  ];
  const chainedModules = [
    { id: "m01", order: 1 },
    { id: "m02", order: 2 },
  ];
  const next = recommendNext({
    modules: chainedModules,
    lessons: chained,
    exercises: [],
    progress: {},
  });
  assert.equal(next.id, "m01-l01");

  const afterFirst = recommendNext({
    modules: chainedModules,
    lessons: chained,
    exercises: [],
    progress: {
      "lesson:m01-l01": {
        id: "lesson:m01-l01",
        kind: "lesson",
        status: "completed",
      },
    },
  });
  assert.equal(afterFirst.id, "m01-l02");
});
