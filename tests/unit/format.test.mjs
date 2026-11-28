import test from "node:test";
import assert from "node:assert/strict";
import { formatCss } from "../../app/simulator/format.js";
import { parseCss } from "../../app/css/parser.js";

test("formats a compact rule conservatively", () => {
  const output = formatCss(".card{color:red;padding:1rem;}");
  assert.match(output, /\.card \{/);
  assert.match(output, /\n  color: red;/);
  assert.match(output, /\n  padding: 1rem;/);
  assert.equal(parseCss(output).diagnostics.filter((item) => item.severity === "error").length, 0);
});

test("preserves comments, strings and data URLs", () => {
  const source = '/* note */\n.a{background:url("data:image/svg+xml;utf8,<svg>{}</svg>");content:"}"}';
  const output = formatCss(source);
  assert.match(output, /\/\* note \*\//);
  assert.match(output, /data:image\/svg\+xml;utf8/);
  assert.match(output, /content: "}"/);
});

test("keeps pseudo-class selectors intact", () => {
  const output = formatCss(".a:hover{color:red;}");
  assert.match(output, /\.a:hover \{/);
  assert.doesNotMatch(output, /\.a:\s/);
});

test("formats at-rules and nested blocks without losing structure", () => {
  const output = formatCss("@media (min-width: 48rem){.card{display:grid;gap:1rem}}");
  assert.match(output, /@media \(min-width: 48rem\) \{/);
  assert.match(output, /\n  \.card \{/);
  assert.match(output, /\n    display: grid;/);
});
