import {
  findAtRules,
  findDeclarations,
  flattenRules,
  hasSyntaxErrors,
  normalizeSelector,
} from "../css/parser.js";
import {
  colorsEqual,
  hasFunction,
  parseColor,
  matchValue,
} from "../css/normalize.js";

/**
 * Check registry. Every check returns:
 *   { passed, reason, params?, measured?, expected? }
 * and never throws for a normal evaluation problem. The engine catches
 * unexpected exceptions and reports them as check errors.
 */

export const CHECK_TYPES = new Set([
  "syntax",
  "rule",
  "computed",
  "layout",
  "responsive",
  "at-rule",
  "custom-property",
  "selector-usage",
  "prohibited",
  "important",
  "function-usage",
  "unit-usage",
  "animation",
  "a11y-focus",
  "contrast",
  "dom",
  "resources",
]);

export async function runCheck(check, env, context) {
  const type = check?.type;
  const runner = RUNNERS[type];
  if (!runner) {
    return fail("unknown-check", { type: String(type ?? "") });
  }
  try {
    return await runner(check, env, context);
  } catch (error) {
    return fail("check-error", { message: String(error?.message ?? error) });
  }
}

const RUNNERS = {
  syntax: syntaxCheck,
  rule: ruleCheck,
  computed: computedCheck,
  layout: layoutCheck,
  responsive: responsiveCheck,
  "at-rule": atRuleCheck,
  "custom-property": customPropertyCheck,
  "selector-usage": selectorUsageCheck,
  prohibited: prohibitedCheck,
  important: importantCheck,
  "function-usage": functionUsageCheck,
  "unit-usage": unitUsageCheck,
  animation: animationCheck,
  "a11y-focus": focusCheck,
  contrast: contrastCheck,
  dom: domCheck,
  resources: resourcesCheck,
};

function syntaxCheck(check, env) {
  const errors = (env.ast.diagnostics ?? []).filter((item) => item.severity === "error");
  if (errors.length === 0) return pass();
  return fail("syntax-error", { count: errors.length }, {
    measured: String(errors.length),
    details: errors.slice(0, 3),
  });
}

function ruleCheck(check, env, context) {
  const declarations = findDeclarations(env.ast, check.selector);
  if (declarations.length === 0) {
    return fail("missing-selector", { selector: check.selector });
  }

  const property = check.property;
  const matching = declarations.filter((declaration) =>
    propertyMatches(declaration.property, property)
  );

  if (matching.length === 0) {
    return fail("missing-property", {
      selector: check.selector,
      property,
    });
  }

  let candidates = matching;

  if (typeof check.important === "boolean") {
    candidates = candidates.filter((declaration) => declaration.important === check.important);
    if (candidates.length === 0) {
      return fail(check.important ? "missing-important" : "prohibited-important", {
        selector: check.selector,
        property,
      });
    }
  }

  if (check.value !== undefined) {
    const options = { root: context?.rootFontSize ?? 16 };
    const valueMatches = candidates.filter((declaration) =>
      matchValue(declaration.value, check.value, options)
    );

    if (valueMatches.length === 0) {
      return fail(
        "value-mismatch",
        {
          selector: check.selector,
          property,
          expected: formatExpected(check.value),
        },
        {
          measured: candidates.map((declaration) => declaration.value).join(" | "),
          expected: formatExpected(check.value),
        }
      );
    }
  }

  return pass({
    measured: candidates.map((declaration) => `${property}: ${declaration.value}`).join(" | "),
  });
}

function computedCheck(check, env, context) {
  if (!context) return fail("check-error", { message: "Missing evaluation context" });
  const element = context.query(check.selector);
  if (!element) {
    return fail("missing-element", { selector: check.selector });
  }

  const actual = context.computed(element, check.property);
  if (!actual) {
    return fail("computed-empty", {
      selector: check.selector,
      property: check.property,
    });
  }

  const fontSize = parseFloat(context.computed(element, "font-size")) || 16;
  const matched = matchValue(actual, check.equals, {
    root: context.rootFontSize,
    fontSize,
  });

  if (!matched) {
    return fail(
      "value-mismatch",
      {
        selector: check.selector,
        property: check.property,
        expected: formatExpected(check.equals),
      },
      {
        measured: `${check.property}: ${actual}`,
        expected: formatExpected(check.equals),
      }
    );
  }

  return pass({ measured: `${check.property}: ${actual}` });
}

function layoutCheck(check, env, context) {
  if (!context) return fail("check-error", { message: "Missing evaluation context" });
  const elements = context.queryAll(check.selector);
  if (elements.length === 0) return fail("missing-element", { selector: check.selector });

  const tolerance = Number(check.tolerance ?? 2);
  const rects = elements.map((element) => context.rect(element));
  const metric = check.metric ?? "same-row";
  let passed = false;
  let measured = "";
  let expected = "";

  if (metric === "same-row") {
    const tops = rects.map((rect) => rect.top);
    const spread = Math.max(...tops) - Math.min(...tops);
    passed = spread <= tolerance;
    measured = `${round(spread)}px`;
    expected = `≤ ${tolerance}px`;
  } else if (metric === "same-column") {
    const lefts = rects.map((rect) => rect.left);
    const spread = Math.max(...lefts) - Math.min(...lefts);
    passed = spread <= tolerance;
    measured = `${round(spread)}px`;
    expected = `≤ ${tolerance}px`;
  } else if (metric === "ordered-row") {
    const lefts = rects.map((rect) => rect.left);
    passed = lefts.every((value, index) => index === 0 || value >= lefts[index - 1] - tolerance);
    measured = lefts.map(round).join(", ");
    expected = "left to right in DOM order";
  } else if (metric === "ordered-column") {
    const tops = rects.map((rect) => rect.top);
    passed = tops.every((value, index) => index === 0 || value >= tops[index - 1] - tolerance);
    measured = tops.map(round).join(", ");
    expected = "top to bottom in DOM order";
  } else if (metric === "gap") {
    const axis = check.axis ?? "row";
    const sorted = [...rects].sort((a, b) =>
      axis === "row" ? a.left - b.left : a.top - b.top
    );
    const gaps = [];
    for (let index = 1; index < sorted.length; index += 1) {
      const previous = sorted[index - 1];
      const current = sorted[index];
      gaps.push(
        axis === "row"
          ? current.left - (previous.left + previous.width)
          : current.top - (previous.top + previous.height)
      );
    }
    const expectedGap = Number(check.px ?? check.value ?? 0);
    const worst = gaps.length ? Math.max(...gaps.map((gap) => Math.abs(gap - expectedGap))) : 0;
    passed = gaps.length > 0 && worst <= tolerance;
    measured = gaps.map((gap) => `${round(gap)}px`).join(", ") || "no gaps";
    expected = `${expectedGap}px ± ${tolerance}px`;
  } else if (metric === "wrap") {
    const tops = rects.map((rect) => Math.round(rect.top / 10));
    const rows = new Set(tops);
    passed = rows.size > 1;
    measured = `${rows.size} rows`;
    expected = "more than one row";
  } else if (metric === "width" || metric === "height") {
    const values = rects.map((rect) => (metric === "width" ? rect.width : rect.height));
    const expectedValue = Number(check.px ?? 0);
    const worst = Math.max(...values.map((value) => Math.abs(value - expectedValue)));
    passed = worst <= tolerance;
    measured = values.map((value) => `${round(value)}px`).join(", ");
    expected = `${expectedValue}px ± ${tolerance}px`;
  } else if (metric === "center") {
    const centers =
      check.axis === "row"
        ? rects.map((rect) => rect.top + rect.height / 2)
        : rects.map((rect) => rect.left + rect.width / 2);
    const spread = Math.max(...centers) - Math.min(...centers);
    passed = spread <= tolerance;
    measured = `${round(spread)}px`;
    expected = `≤ ${tolerance}px`;
  }

  if (!passed) {
    return fail("layout-mismatch", { metric }, { measured, expected });
  }
  return pass({ measured });
}

async function responsiveCheck(check, env) {
  if (!Array.isArray(check.viewports) || check.viewports.length === 0) {
    return fail("check-error", { message: "Responsive check has no viewports" });
  }

  let passedCount = 0;
  const failures = [];

  for (const viewport of check.viewports) {
    const context = await env.getContext(viewport);
    for (const subcheck of viewport.checks ?? []) {
      const result = await env.runCheck(subcheck, context);
      if (result.passed) {
        passedCount += 1;
      } else {
        failures.push({
          viewport: `${viewport.width}×${viewport.height}`,
          reason: result.reason,
          params: result.params,
        });
      }
    }
  }

  if (failures.length > 0) {
    return fail(
      "responsive-mismatch",
      { count: failures.length, total: passedCount + failures.length },
      { details: failures.slice(0, 4) }
    );
  }

  return pass();
}

function atRuleCheck(check, env) {
  const atRules = findAtRules(env.ast, check.name);
  if (atRules.length === 0) return fail("missing-at-rule", { name: check.name });

  if (check.condition) {
    const wanted = String(check.condition).toLowerCase().replace(/\s+/g, "");
    const matched = atRules.some((rule) =>
      rule.prelude.toLowerCase().replace(/\s+/g, "").includes(wanted)
    );
    if (!matched) {
      return fail(
        "value-mismatch",
        { selector: `@${check.name}`, property: "condition", expected: check.condition },
        { measured: atRules.map((rule) => rule.prelude).join(" | ") }
      );
    }
  }

  return pass({ measured: atRules.map((rule) => rule.prelude).join(" | ") });
}

function customPropertyCheck(check, env, context) {
  const wanted = check.name;
  if (!wanted?.startsWith("--")) {
    return fail("check-error", { message: "Custom property name must start with --" });
  }

  const declarations = allDeclarations(env.ast).filter(
    (declaration) =>
      declaration.property === wanted &&
      (!check.selector || declaration.selector === normalizeSelector(check.selector))
  );

  if (declarations.length === 0) {
    return fail("missing-custom-property", { name: wanted });
  }

  if (check.value !== undefined) {
    const matches = declarations.some((declaration) =>
      matchValue(declaration.value, check.value, { root: context?.rootFontSize ?? 16 })
    );
    if (!matches) {
      return fail(
        "value-mismatch",
        { selector: check.selector ?? ":root", property: wanted, expected: formatExpected(check.value) },
        { measured: declarations.map((declaration) => declaration.value).join(" | ") }
      );
    }
  }

  const usageDeclarations = check.usedBy
    ? findDeclarations(env.ast, check.usedBy)
    : allDeclarations(env.ast);
  const used = usageDeclarations.some((declaration) =>
    String(declaration.value).toLowerCase().includes(`var(${wanted.toLowerCase()}`)
  );

  if (check.usedBy && usageDeclarations.length === 0) {
    return fail("missing-selector", { selector: check.usedBy });
  }
  if (!used) {
    return fail("missing-use", { name: wanted, where: check.usedBy ?? "CSS" });
  }

  return pass();
}

function selectorUsageCheck(check, env) {
  const wanted = normalizeSelector(check.selector);
  const present = flattenRules(env.ast).some((entry) =>
    entry.rule.selectorList?.includes(wanted)
  );
  const expected = check.present !== false;

  if (present !== expected) {
    return fail(expected ? "missing-selector" : "prohibited-selector", {
      selector: check.selector,
    });
  }
  return pass();
}

function prohibitedCheck(check, env) {
  const declarations = allDeclarations(env.ast);

  if (check.property) {
    const used = declarations.filter((declaration) =>
      propertyMatches(declaration.property, check.property)
    );
    if (used.length > 0) return fail("prohibited", { detail: check.property });
  }

  if (check.selector) {
    const wanted = normalizeSelector(check.selector);
    const present = flattenRules(env.ast).some((entry) =>
      entry.rule.selectorList?.includes(wanted)
    );
    if (present) return fail("prohibited", { detail: check.selector });
  }

  if (check.important === true) {
    if (declarations.some((declaration) => declaration.important)) {
      return fail("prohibited", { detail: "!important" });
    }
  }

  return pass();
}

function importantCheck(check, env) {
  let declarations = allDeclarations(env.ast);
  if (check.property) {
    declarations = declarations.filter((declaration) =>
      propertyMatches(declaration.property, check.property)
    );
  }
  if (check.selector) {
    const wanted = normalizeSelector(check.selector);
    declarations = declarations.filter(
      (declaration) => declaration.selector === wanted
    );
  }

  const hasImportant = declarations.some((declaration) => declaration.important);
  const expected = check.expected !== false;

  if (hasImportant !== expected) {
    return fail(expected ? "missing-important" : "prohibited-important", {
      selector: check.selector ?? "CSS",
      property: check.property ?? "declaration",
    });
  }
  return pass();
}

function functionUsageCheck(check, env) {
  let declarations = allDeclarations(env.ast);
  if (check.property) {
    declarations = declarations.filter((declaration) =>
      propertyMatches(declaration.property, check.property)
    );
  }
  if (check.selector) {
    const wanted = normalizeSelector(check.selector);
    declarations = declarations.filter(
      (declaration) => declaration.selector === wanted
    );
  }

  const used = declarations.some((declaration) =>
    hasFunction(declaration.value, check.name)
  );
  if (!used) {
    return fail("missing-use", { name: `${check.name}()`, where: check.selector ?? "CSS" });
  }
  return pass();
}

function unitUsageCheck(check, env) {
  const unit = String(check.unit ?? "").replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
  let declarations = allDeclarations(env.ast);
  if (check.property) {
    declarations = declarations.filter((declaration) =>
      propertyMatches(declaration.property, check.property)
    );
  }
  if (check.selector) {
    const wanted = normalizeSelector(check.selector);
    declarations = declarations.filter(
      (declaration) => declaration.selector === wanted
    );
  }

  const pattern = new RegExp(`-?(?:\\d+\\.?\\d*|\\.\\d+)${unit}(?![a-z])`, "i");
  const used = declarations.some((declaration) => pattern.test(declaration.value));
  if (!used) {
    return fail("missing-use", { name: check.unit, where: check.selector ?? "CSS" });
  }
  return pass();
}

async function animationCheck(check, env, context) {
  if (check.keyframes) {
    const frames = findAtRules(env.ast, "keyframes");
    const matched = frames.some((rule) =>
      rule.prelude.toLowerCase().includes(String(check.keyframes).toLowerCase())
    );
    if (!matched) return fail("missing-at-rule", { name: `@keyframes ${check.keyframes}` });
  }
  return computedCheck(check, env, context);
}

function focusCheck(check, env, context) {
  if (!context) return fail("check-error", { message: "Missing evaluation context" });
  const element = context.query(check.selector);
  if (!element) return fail("missing-element", { selector: check.selector });

  context.focus(element);
  const style = context.style(element);
  if (!style) return fail("missing-element", { selector: check.selector });

  if (check.property) {
    const actual = context.computed(element, check.property);
    const matched = matchValue(actual, check.equals, {
      root: context.rootFontSize,
      fontSize: parseFloat(context.computed(element, "font-size")) || 16,
    });
    if (!matched) {
      return fail(
        "value-mismatch",
        {
          selector: check.selector,
          property: check.property,
          expected: formatExpected(check.equals),
        },
        { measured: `${check.property}: ${actual}` }
      );
    }
    return pass();
  }

  const outlineStyle = style.outlineStyle;
  const outlineWidth = parseFloat(style.outlineWidth) || 0;
  const boxShadow = style.boxShadow;

  const visible =
    (outlineStyle !== "none" && outlineWidth > 0) ||
    (boxShadow && boxShadow !== "none");

  if (!visible) {
    const sourceResult = focusFromSource(check, env, context);
    if (sourceResult) return sourceResult;
  }

  if (!visible) return fail("focus-not-visible", { selector: check.selector });
  return pass();
}

function focusFromSource(check, env, context) {
  const base = normalizeSelector(check.selector);
  const focusSelectors = [`${base}:focus`, `${base}:focus-visible`];
  const declarations = [];

  for (const entry of flattenRules(env.ast)) {
    if (entry.rule.selectorList?.some((selector) => focusSelectors.includes(selector))) {
      declarations.push(...(entry.rule.declarations ?? []));
    }
  }

  if (declarations.length === 0) return null;

  if (check.property) {
    const candidates = declarations.filter(
      (declaration) => declaration.property.toLowerCase() === check.property.toLowerCase()
    );
    if (candidates.length === 0) return null;
    const matched = candidates.some((declaration) =>
      matchValue(declaration.value, check.equals, { root: context.rootFontSize })
    );
    if (!matched) {
      return fail(
        "value-mismatch",
        {
          selector: check.selector,
          property: check.property,
          expected: formatExpected(check.equals),
        },
        { measured: candidates.map((declaration) => declaration.value).join(" | ") }
      );
    }
    return pass({ measured: candidates.map((declaration) => declaration.value).join(" | ") });
  }

  const visibleDeclaration = declarations.find((declaration) => {
    const property = declaration.property.toLowerCase();
    const value = declaration.value.trim().toLowerCase();
    if (property === "outline") return value !== "none" && !value.startsWith("0 ");
    if (property === "outline-width") return parseFloat(value) > 0;
    if (property === "outline-style") return value !== "none";
    if (property === "box-shadow") return value !== "none";
    if (["border", "border-width", "background", "background-color"].includes(property)) {
      return value !== "none" && value !== "transparent";
    }
    return false;
  });

  if (visibleDeclaration) {
    return pass({ measured: `${visibleDeclaration.property}: ${visibleDeclaration.value}` });
  }
  return null;
}

function contrastCheck(check, env, context) {
  if (!context) return fail("check-error", { message: "Missing evaluation context" });
  const element = context.query(check.selector);
  if (!element) return fail("missing-element", { selector: check.selector });

  const foreground = parseColor(context.computed(element, "color"));
  if (!foreground) return fail("computed-empty", { selector: check.selector, property: "color" });

  let background = { r: 255, g: 255, b: 255, a: 1 };
  let current = element;
  while (current) {
    const color = parseColor(context.computed(current, "background-color"));
    if (color && color.a > 0.95) {
      background = color;
      break;
    }
    current = current.parentElement;
  }

  const text = blend(foreground, background);
  const ratio = contrastRatio(text, background);
  const min = Number(check.min ?? 4.5);

  if (ratio + 0.01 < min) {
    return fail(
      "contrast-low",
      { min, ratio: round(ratio) },
      { measured: `${round(ratio)}:1`, expected: `≥ ${min}:1` }
    );
  }

  return pass({ measured: `${round(ratio)}:1` });
}

function domCheck(check, env, context) {
  if (!context) return fail("check-error", { message: "Missing evaluation context" });
  const elements = context.queryAll(check.selector);

  if (check.exists === false) {
    if (elements.length > 0) {
      return fail("prohibited-selector", { selector: check.selector });
    }
    return pass();
  }

  if (elements.length === 0) {
    return fail("missing-element", { selector: check.selector });
  }

  if (check.count !== undefined) {
    const expected = Number(check.count);
    if (elements.length !== expected) {
      return fail(
        "count-mismatch",
        { selector: check.selector, expected },
        { measured: String(elements.length), expected: String(expected) }
      );
    }
  }

  return pass({ measured: `${elements.length} element(s)` });
}

function resourcesCheck(check, env) {
  const source = `${env.css}\n${env.html}`;
  const match = source.match(/(?:https?:)?\/\/[^\s"'()]+/i);
  if (match) {
    return fail("external-resource", {}, { measured: match[0] });
  }
  if (/@import\s+(?:url\()?\s*['"]?(?:https?:)?\/\//i.test(env.css)) {
    return fail("external-resource", {}, { measured: "@import" });
  }
  return pass();
}

/* Helpers ----------------------------------------------------------------- */

function allDeclarations(ast) {
  const declarations = [];
  for (const entry of flattenRules(ast)) {
    for (const declaration of entry.rule.declarations ?? []) {
      declarations.push({
        ...declaration,
        selector: normalizeSelector(entry.rule.selectors),
        context: entry.context,
      });
    }
  }
  return declarations;
}

function propertyMatches(actual, expected) {
  if (!actual || !expected) return false;
  if (expected.startsWith("--")) return actual === expected;
  return actual.toLowerCase() === expected.toLowerCase();
}

function formatExpected(expected) {
  if (expected === null || expected === undefined) return "";
  if (typeof expected === "string") return expected;
  if (typeof expected === "number") return String(expected);
  if ("px" in expected) return `${expected.px}px`;
  if ("number" in expected) return String(expected.number);
  if (expected.kind === "contains") return `contains ${expected.value}`;
  if (expected.kind === "regex") return String(expected.value);
  if (expected.kind === "function") return `${expected.name}()`;
  if (expected.kind === "color") return String(expected.value);
  if (expected.kind === "keyword") return String(expected.value);
  if (expected.kind === "list") return (expected.value ?? []).join(", ");
  return "expected value";
}

function contrastRatio(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

function luminance({ r, g, b }) {
  const channel = (value) => {
    const v = value / 255;
    return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4;
  };
  return 0.2126 * channel(r) + 0.7152 * channel(g) + 0.0722 * channel(b);
}

function blend(foreground, background) {
  const alpha = foreground.a ?? 1;
  return {
    r: foreground.r * alpha + background.r * (1 - alpha),
    g: foreground.g * alpha + background.g * (1 - alpha),
    b: foreground.b * alpha + background.b * (1 - alpha),
    a: 1,
  };
}

function round(value) {
  return Math.round(value * 100) / 100;
}

function pass(extra = {}) {
  return { passed: true, reason: "passed", ...extra };
}

function fail(reason, params = {}, extra = {}) {
  return { passed: false, reason, params, ...extra };
}

export { colorsEqual };
