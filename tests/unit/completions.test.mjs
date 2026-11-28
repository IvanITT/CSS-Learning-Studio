import test from "node:test";
import assert from "node:assert/strict";
import {
  getSuggestions,
  detectContext,
  PROPERTY_NAMES,
} from "../../app/simulator/completions.js";

test("suggests properties inside a block", () => {
  const source = "body {\n  dis";
  const position = source.length;
  const context = detectContext(source, position);
  assert.equal(context.kind, "property");
  const result = getSuggestions(source, position);
  assert.ok(result.items.some((item) => item.label === "display"));
});

test("suggests values after a property colon", () => {
  const source = ".card {\n  display: f";
  const position = source.length;
  const context = detectContext(source, position);
  assert.equal(context.kind, "value");
  assert.equal(context.property, "display");
  const result = getSuggestions(source, position);
  assert.ok(result.items.some((item) => item.label === "flex"));
});

test("suggests at-rules after @", () => {
  const source = "@med";
  const result = getSuggestions(source, source.length);
  assert.ok(result.items.some((item) => item.label === "@media"));
});

test("suggests pseudo-classes without duplicating the colon", () => {
  const source = "a:hov";
  const position = source.length;
  const context = detectContext(source, position);
  assert.equal(context.kind, "pseudo");
  assert.equal(context.start, 1);
  const result = getSuggestions(source, position);
  assert.ok(result.items.some((item) => item.label === ":hover"));
});

test("does not suggest inside comments or strings", () => {
  const comment = "/* dis";
  assert.equal(getSuggestions(comment, comment.length).items.length, 0);
  const string = '.a { content: "dis';
  assert.equal(getSuggestions(string, string.length).items.length, 0);
});

test("property dataset is non-empty and unique", () => {
  assert.ok(PROPERTY_NAMES.size > 40);
  assert.equal(PROPERTY_NAMES.size, new Set(PROPERTY_NAMES).size);
});
