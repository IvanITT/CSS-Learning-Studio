import test from "node:test";
import assert from "node:assert/strict";
import {
  parseLength,
  parseNumber,
  parseColor,
  colorsEqual,
  matchValue,
  hasFunction,
  normalizeValue,
  isColorLike,
} from "../../app/css/normalize.js";

test("converts lengths to px", () => {
  assert.equal(parseLength("1rem"), 16);
  assert.equal(parseLength("2rem", { root: 20 }), 40);
  assert.equal(parseLength("1em", { fontSize: 22 }), 22);
  assert.equal(parseLength("50%", { percentBase: 200 }), 100);
  assert.equal(parseLength("1in"), 96);
  assert.equal(parseLength("0"), 0);
  assert.equal(parseLength("auto"), null);
  assert.equal(parseLength("1vw"), null);
});

test("parses numbers", () => {
  assert.equal(parseNumber("1.6"), 1.6);
  assert.equal(parseNumber("-2"), -2);
  assert.equal(parseNumber("1rem"), null);
});

test("normalizes colors from different syntaxes", () => {
  assert.deepEqual(parseColor("#fff"), { r: 255, g: 255, b: 255, a: 1 });
  assert.deepEqual(parseColor("#0f766e"), { r: 15, g: 118, b: 110, a: 1 });
  assert.equal(colorsEqual("#0f766e", "rgb(15, 118, 110)"), true);
  assert.equal(colorsEqual("#ffffff", "white"), true);
  assert.equal(colorsEqual("red", "blue"), false);
  assert.equal(colorsEqual("#ffffffcc", "#ffffff"), false);
});

test("converts hsl to rgb", () => {
  const red = parseColor("hsl(0 100% 50%)");
  assert.ok(Math.abs(red.r - 255) < 0.5);
  assert.ok(Math.abs(red.g) < 0.5);
  assert.ok(Math.abs(red.b) < 0.5);
});

test("parses modern oklch colors", () => {
  const color = parseColor("oklch(62.8% 0.126 190)");
  assert.ok(color);
  assert.ok(color.r >= 0 && color.r <= 255);
  assert.ok(color.g >= 0 && color.g <= 255);
  assert.ok(color.b >= 0 && color.b <= 255);
  assert.equal(color.a, 1);
});

test("matches values by color, length, number, keyword and contains", () => {
  assert.equal(matchValue("rgb(15, 118, 110)", "#0f766e"), true);
  assert.equal(matchValue("32px", "2rem"), true);
  assert.equal(matchValue("25.6px", { px: 25.6, tolerance: 0.8 }), true);
  assert.equal(matchValue("25.6px", { px: 32, tolerance: 1 }), false);
  assert.equal(matchValue("1.6", { number: 1.6, tolerance: 0.01 }), true);
  assert.equal(matchValue("FLEX", "flex"), true);
  assert.equal(matchValue("system-ui, sans-serif", { kind: "contains", value: "sans-serif" }), true);
  assert.equal(matchValue("clamp(1rem, 2vw, 3rem)", { kind: "function", name: "clamp" }), true);
  assert.equal(matchValue("calc(100% - 1rem)", { kind: "function", name: "calc" }), true);
});

test("detects functions and color-like values", () => {
  assert.equal(hasFunction("color-mix(in srgb, red, blue)", "color-mix"), true);
  assert.equal(hasFunction("var(--gap, 1rem)", "var"), true);
  assert.equal(hasFunction("rgb(0 0 0)", "clamp"), false);
  assert.equal(isColorLike("oklch(0.6 0.1 200)"), true);
  assert.equal(isColorLike("16px"), false);
});

test("normalizes whitespace and case for keywords", () => {
  assert.equal(normalizeValue("  FLEX  "), "flex");
  assert.equal(normalizeValue("system-ui,\n sans-serif"), "system-ui, sans-serif");
});
