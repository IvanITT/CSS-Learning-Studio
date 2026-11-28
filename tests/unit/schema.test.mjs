import test from "node:test";
import assert from "node:assert/strict";
import { validateCheck } from "../../app/evaluator/schema.js";

const VALID = [
  { type: "syntax" },
  { type: "rule", selector: ".a", property: "color" },
  { type: "computed", selector: ".a", property: "display", equals: "flex" },
  { type: "layout", selector: ".a", metric: "same-row" },
  {
    type: "responsive",
    viewports: [
      {
        width: 390,
        height: 800,
        checks: [{ type: "computed", selector: ".a", property: "display", equals: "block" }],
      },
    ],
  },
  { type: "at-rule", name: "media" },
  { type: "custom-property", name: "--gap", usedBy: ".card" },
  { type: "selector-usage", selector: ".a" },
  { type: "prohibited", property: "float" },
  { type: "important", expected: false },
  { type: "function-usage", name: "calc" },
  { type: "unit-usage", unit: "rem" },
  { type: "animation", selector: ".a", property: "animation-name", equals: "fade" },
  { type: "a11y-focus", selector: ".a" },
  { type: "contrast", selector: ".a", min: 4.5 },
  { type: "dom", selector: ".a", count: 1 },
  { type: "resources" },
];

test("every check type has a valid schema example", () => {
  for (const check of VALID) {
    assert.deepEqual(validateCheck(check), [], `${check.type} should be valid`);
  }
});

test("rejects unknown check types", () => {
  assert.match(validateCheck({ type: "nope" })[0], /unknown check type/);
});

test("rejects missing required fields", () => {
  assert.ok(validateCheck({ type: "computed", selector: ".a" }).length > 0);
  assert.ok(validateCheck({ type: "rule", property: "color" }).length > 0);
  assert.ok(validateCheck({ type: "custom-property", name: "gap" }).length > 0);
  assert.ok(validateCheck({ type: "prohibited" }).length > 0);
});

test("validates responsive subchecks recursively", () => {
  const errors = validateCheck({
    type: "responsive",
    viewports: [
      {
        width: 390,
        height: 800,
        checks: [{ type: "computed", selector: ".a" }],
      },
    ],
  });
  assert.ok(errors.some((error) => error.includes("equals")));
});
