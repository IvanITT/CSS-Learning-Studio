import { parseCss, flattenRules, normalizeSelector } from "../css/parser.js";

/**
 * Non-blocking CSS diagnostics for the editor. Parser errors/warnings plus a
 * few authoring checks. Unknown properties are intentionally not guessed.
 */
export function lintCss(source) {
  const text = String(source ?? "");
  const ast = parseCss(text);
  const diagnostics = (ast.diagnostics ?? []).map((item) => ({
    severity: item.severity,
    code: item.code,
    message: item.message,
    line: item.line,
    column: item.column,
    offset: item.offset,
  }));

  diagnostics.push(...findDuplicateProperties(ast));
  diagnostics.push(...findExternalResources(text));

  return diagnostics.sort(
    (a, b) => (a.line ?? 0) - (b.line ?? 0) || (a.column ?? 0) - (b.column ?? 0)
  );
}

export function countDiagnostics(diagnostics) {
  return (diagnostics ?? []).reduce(
    (counts, item) => {
      if (item.severity === "error") counts.errors += 1;
      else counts.warnings += 1;
      return counts;
    },
    { errors: 0, warnings: 0 }
  );
}

function findDuplicateProperties(ast) {
  const diagnostics = [];

  for (const entry of flattenRules(ast)) {
    const seen = new Map();
    for (const declaration of entry.rule.declarations ?? []) {
      if (declaration.property.startsWith("--")) continue;
      const key = declaration.property.toLowerCase();
      if (seen.has(key)) {
        diagnostics.push({
          severity: "warning",
          code: "duplicate-property",
          message: `Duplicate property ${declaration.property}`,
          line: declaration.line,
          column: declaration.column,
          offset: declaration.offset,
          selector: normalizeSelector(entry.rule.selectors),
        });
      } else {
        seen.set(key, declaration);
      }
    }
  }

  return diagnostics;
}

function findExternalResources(text) {
  const diagnostics = [];
  const pattern = /(?:https?:)?\/\/[^\s"'()]+/gi;
  let match;

  while ((match = pattern.exec(text)) !== null) {
    const position = positionAt(text, match.index);
    diagnostics.push({
      severity: "warning",
      code: "external-resource",
      message: "External resource blocked by the preview sandbox",
      line: position.line,
      column: position.column,
      offset: match.index,
      detail: match[0],
    });
  }

  return diagnostics;
}

function positionAt(text, offset) {
  const before = text.slice(0, offset);
  const lastBreak = before.lastIndexOf("\n");
  return {
    line: before.split("\n").length,
    column: offset - lastBreak,
  };
}
