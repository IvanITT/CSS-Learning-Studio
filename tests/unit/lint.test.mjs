import test from "node:test";
import assert from "node:assert/strict";
import { lintCss, countDiagnostics } from "../../app/css/lint.js";

test("valid CSS has no diagnostics", () => {
  const diagnostics = lintCss(".card { color: #0f766e; padding: 1rem; }");
  assert.deepEqual(diagnostics, []);
});

test("reports an unclosed block", () => {
  const diagnostics = lintCss(".card { color: red;");
  assert.ok(diagnostics.some((item) => item.code === "unclosed-block"));
  assert.ok(countDiagnostics(diagnostics).errors >= 1);
});

test("reports duplicate properties as warnings", () => {
  const diagnostics = lintCss(".card { color: red; color: blue; }");
  const duplicate = diagnostics.find((item) => item.code === "duplicate-property");
  assert.ok(duplicate);
  assert.equal(duplicate.severity, "warning");
});

test("reports external resources", () => {
  const diagnostics = lintCss(".card { background: url(https://example.com/x.png); }");
  assert.ok(diagnostics.some((item) => item.code === "external-resource"));
});
