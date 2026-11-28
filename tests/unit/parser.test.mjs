import test from "node:test";
import assert from "node:assert/strict";
import {
  parseCss,
  splitSelectors,
  normalizeSelector,
  findDeclarations,
  findAtRules,
  hasSyntaxErrors,
} from "../../app/css/parser.js";

test("parses a simple stylesheet with comments and multiple selectors", () => {
  const ast = parseCss(`
    /* comment with { braces } */
    body, .card > h2 {
      color: #0f766e;
      font-family: system-ui, sans-serif !important;
    }
  `);

  assert.equal(ast.rules.length, 1);
  const rule = ast.rules[0];
  assert.deepEqual(rule.selectorList, ["body", ".card > h2"]);
  assert.equal(rule.declarations.length, 2);
  assert.equal(rule.declarations[0].property, "color");
  assert.equal(rule.declarations[1].important, true);
  assert.equal(hasSyntaxErrors(ast), false);
});

test("parses at-rules and keyframes", () => {
  const ast = parseCss(`
    @import url("data:text/css,a{b:c}");
    @media (min-width: 48rem) { .card { padding: 1rem } }
    @keyframes fade { from { opacity: 0 } to { opacity: 1 } }
    @font-face { font-family: "Local"; src: url(data:font/woff2;base64,aa==) }
  `);

  assert.equal(findAtRules(ast, "media").length, 1);
  assert.equal(findAtRules(ast, "keyframes").length, 1);
  assert.equal(findAtRules(ast, "font-face").length, 1);
  assert.equal(hasSyntaxErrors(ast), false);

  const media = findAtRules(ast, "media")[0];
  assert.equal(media.prelude, "(min-width: 48rem)");
  assert.equal(media.rules.length, 1);
  assert.equal(media.rules[0].declarations[0].value, "1rem");
});

test("handles strings, url() and braces inside values", () => {
  const ast = parseCss(`
    .x {
      background: url("data:image/svg+xml,<svg>{}</svg>");
      content: "}";
      width: calc(100% - 2rem);
    }
  `);

  assert.equal(hasSyntaxErrors(ast), false);
  assert.equal(ast.rules[0].declarations.length, 3);
  assert.match(ast.rules[0].declarations[0].value, /data:image/);
  assert.equal(ast.rules[0].declarations[1].value, '"}"');
});

test("recovers from an unclosed block", () => {
  const ast = parseCss("body { color: red");
  assert.equal(hasSyntaxErrors(ast), true);
  assert.ok(ast.diagnostics.some((item) => item.code === "unclosed-block"));
});

test("reports a declaration without a colon", () => {
  const ast = parseCss("body { color red; background: white; }");
  assert.ok(ast.diagnostics.some((item) => item.code === "missing-colon"));
  assert.equal(ast.rules[0].declarations.length, 1);
});

test("parses CSS nesting without treating it as a declaration", () => {
  const ast = parseCss(".card { color: red; &:hover { color: blue; } }");
  assert.equal(hasSyntaxErrors(ast), false);
  assert.equal(ast.rules[0].declarations.length, 1);
  assert.equal(ast.rules[0].nested.length, 1);
  assert.equal(ast.rules[0].nested[0].selectorList[0], "&:hover");
});

test("finds declarations for a selector, including grouped selectors", () => {
  const ast = parseCss("body, html { color: black; } .card { color: red; }");
  const declarations = findDeclarations(ast, "body");
  assert.equal(declarations.length, 1);
  assert.equal(declarations[0].value, "black");
});

test("splits selectors without breaking commas inside functions", () => {
  const selectors = splitSelectors(":is(.a, .b), .c, [data-x='a,b']");
  assert.deepEqual(selectors, [":is(.a, .b)", ".c", "[data-x='a,b']"]);
});

test("normalizes whitespace around combinators", () => {
  assert.equal(normalizeSelector("  .card   >   h2  "), ".card > h2");
  assert.equal(normalizeSelector(".a+.b"), ".a + .b");
});

test("handles an unclosed comment without throwing", () => {
  const ast = parseCss("body { color: red; } /* still open");
  assert.ok(ast.diagnostics.some((item) => item.code === "unclosed-comment"));
});

test("empty input is valid", () => {
  const ast = parseCss("");
  assert.equal(ast.rules.length, 0);
  assert.equal(hasSyntaxErrors(ast), false);
});
