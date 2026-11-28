import test from "node:test";
import assert from "node:assert/strict";
import { fileURLToPath } from "node:url";
import { validateContent } from "../../tools/validate-content.mjs";
import { checkCoverage } from "../../tools/coverage.mjs";
import { CHECK_TYPES } from "../../app/evaluator/checks.js";

const ROOT = fileURLToPath(new URL("../..", import.meta.url));

test("content validation reports no errors", async () => {
  const result = await validateContent(ROOT);
  assert.deepEqual(result.errors, []);
});

test("the Phase 9 content is present", async () => {
  const result = await validateContent(ROOT);
  assert.equal(result.stats.modules, 28);
  assert.equal(result.stats.lessons, 84);
  assert.equal(result.stats.exercises, 224);
  assert.equal(result.stats.challenges, 26);
  assert.equal(result.stats.reference, 180);
});

test("challenge tracks match the production plan", async () => {
  const result = await validateContent(ROOT);
  const tracks = {};
  for (const challenge of result.challenges) {
    tracks[challenge.track] = (tracks[challenge.track] ?? 0) + 1;
  }
  assert.deepEqual(tracks, {
    short: 8,
    review: 6,
    multi: 5,
    project: 6,
    capstone: 1,
  });
});

test("challenges have editable files, requirements, hints and a solution", async () => {
  const result = await validateContent(ROOT);
  assert.equal(result.challenges.length, 26);
  for (const challenge of result.challenges) {
    assert.match(challenge.id, /^ch-\d{2}$/);
    assert.ok(challenge.requirements.length >= 4);
    assert.ok(challenge.checklist.length >= 3);
    assert.ok(challenge.hints.length >= 2);
    assert.deepEqual(
      challenge.files.map((file) => file.type).sort(),
      ["css", "html"]
    );
    assert.ok(challenge.files.every((file) => file.editable === true));
    assert.ok(challenge.solution.css.trim().length > 0);
    assert.notEqual(
      challenge.files.find((file) => file.type === "css").content.replace(/\s+/g, ""),
      challenge.solution.css.replace(/\s+/g, "")
    );
    assert.ok(
      challenge.requirements.every((requirement) =>
        CHECK_TYPES.has(requirement.check.type)
      )
    );
  }
});

test("coverage gate passes with every lesson attached", async () => {
  const result = await checkCoverage(ROOT);
  assert.deepEqual(result.errors, []);
  assert.equal(result.counts.exercises, 224);
  assert.equal(result.counts.challenges, 26);
});

test("the reference catalog is bilingual and linked", async () => {
  const result = await validateContent(ROOT);
  assert.equal(result.reference.length, 180);
  assert.ok(result.reference.every((entry) => entry.id && entry.purpose?.es && entry.purpose?.en));
  assert.ok(result.reference.every((entry) => Array.isArray(entry.related) && Array.isArray(entry.lessons)));
});

test("the sample exercise has meaningful requirements, hints and a solution", async () => {
  const result = await validateContent(ROOT);
  const exercise = result.exercises[0];
  assert.ok(exercise);
  assert.ok(exercise.requirements.length >= 6);
  assert.ok(exercise.hints.length >= 2);
  assert.ok(exercise.solution.css.trim().length > 0);
  assert.notEqual(
    exercise.css.replace(/\s+/g, ""),
    exercise.solution.css.replace(/\s+/g, "")
  );
  assert.ok(exercise.requirements.every((requirement) => CHECK_TYPES.has(requirement.check.type)));
});

test("all 17 check types are registered", () => {
  assert.equal(CHECK_TYPES.size, 17);
});
