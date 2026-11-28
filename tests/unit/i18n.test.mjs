import test from "node:test";
import assert from "node:assert/strict";
import { DICTIONARIES } from "../../app/i18n/i18n.js";

const es = DICTIONARIES.es;
const en = DICTIONARIES.en;

test("Spanish and English dictionaries have the same keys", () => {
  assert.deepEqual(Object.keys(es).sort(), Object.keys(en).sort());
});

test("no translation is empty", () => {
  for (const [lang, dictionary] of Object.entries(DICTIONARIES)) {
    for (const [key, value] of Object.entries(dictionary)) {
      assert.equal(typeof value, "string", `${lang}.${key} must be a string`);
      assert.ok(value.trim().length > 0, `${lang}.${key} is empty`);
    }
  }
});

test("placeholder names match between languages", () => {
  const placeholders = (value) =>
    [...value.matchAll(/\{(\w+)\}/g)].map((match) => match[1]).sort();

  for (const key of Object.keys(es)) {
    assert.deepEqual(
      placeholders(es[key]),
      placeholders(en[key]),
      `placeholders differ for ${key}`
    );
  }
});

test("core UI keys exist in both languages", () => {
  const required = [
    "nav.dashboard",
    "nav.course",
    "nav.exercises",
    "nav.progress",
    "nav.settings",
    "dashboard.title",
    "lesson.complete",
    "exercise.check",
    "settings.resetConfirm",
    "check.passed",
    "toast.storageError",
  ];
  for (const key of required) {
    assert.ok(es[key], `missing es.${key}`);
    assert.ok(en[key], `missing en.${key}`);
  }
});
