import test from "node:test";
import assert from "node:assert/strict";
import {
  clampSplit,
  MIN_SPLIT,
  MAX_SPLIT,
  DEFAULT_SPLIT,
} from "../../app/simulator/split.js";

test("split clamps to the allowed range", () => {
  assert.equal(clampSplit(10), MIN_SPLIT);
  assert.equal(clampSplit(99), MAX_SPLIT);
  assert.equal(clampSplit(55), 55);
  assert.equal(clampSplit("60"), 60);
  assert.equal(clampSplit("not a number"), DEFAULT_SPLIT);
  assert.equal(clampSplit(NaN), DEFAULT_SPLIT);
});
