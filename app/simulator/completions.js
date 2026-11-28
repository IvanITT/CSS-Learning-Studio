/**
 * Local autocomplete dataset and a small CSS context detector.
 * No network, no language server: only curated properties, values, at-rules,
 * pseudo-classes, pseudo-elements and functions.
 */

export const CSS_PROPERTIES = [
  { name: "display", values: ["block", "inline", "inline-block", "flex", "grid", "none", "contents"], detail: "layout" },
  { name: "position", values: ["static", "relative", "absolute", "fixed", "sticky"], detail: "layout" },
  { name: "box-sizing", values: ["border-box", "content-box"], detail: "box model" },
  { name: "width", values: ["100%", "auto", "min-content", "max-content", "fit-content", "clamp(10rem, 50%, 40rem)"], detail: "size" },
  { name: "height", values: ["auto", "100%", "100vh", "100dvh"], detail: "size" },
  { name: "min-width", values: ["0", "100%", "min-content"], detail: "size" },
  { name: "max-width", values: ["60ch", "100%", "72rem"], detail: "size" },
  { name: "min-height", values: ["0", "100vh", "100dvh"], detail: "size" },
  { name: "max-height", values: ["100vh", "80vh"], detail: "size" },
  { name: "margin", values: ["0", "1rem", "0 auto", "1rem auto"], detail: "box model" },
  { name: "margin-top", values: ["0", "1rem"], detail: "box model" },
  { name: "margin-right", values: ["0", "1rem"], detail: "box model" },
  { name: "margin-bottom", values: ["0", "1rem"], detail: "box model" },
  { name: "margin-left", values: ["0", "auto", "1rem"], detail: "box model" },
  { name: "padding", values: ["0", "1rem", "1rem 1.5rem"], detail: "box model" },
  { name: "padding-top", values: ["0", "1rem"], detail: "box model" },
  { name: "padding-right", values: ["0", "1rem"], detail: "box model" },
  { name: "padding-bottom", values: ["0", "1rem"], detail: "box model" },
  { name: "padding-left", values: ["0", "1rem"], detail: "box model" },
  { name: "border", values: ["1px solid currentColor", "1px solid #e1d8c6", "none"], detail: "border" },
  { name: "border-radius", values: ["0", "8px", "12px", "999px"], detail: "border" },
  { name: "border-color", values: ["currentColor", "#e1d8c6", "transparent"], detail: "border" },
  { name: "border-width", values: ["1px", "2px"], detail: "border" },
  { name: "overflow", values: ["visible", "hidden", "auto", "scroll", "clip"], detail: "overflow" },
  { name: "overflow-x", values: ["auto", "hidden", "scroll"], detail: "overflow" },
  { name: "overflow-y", values: ["auto", "hidden", "scroll"], detail: "overflow" },
  { name: "gap", values: ["0", "0.5rem", "1rem", "1.5rem"], detail: "layout" },
  { name: "row-gap", values: ["0", "1rem"], detail: "layout" },
  { name: "column-gap", values: ["0", "1rem"], detail: "layout" },
  { name: "flex", values: ["1", "1 1 auto", "0 0 auto", "none"], detail: "flexbox" },
  { name: "flex-direction", values: ["row", "row-reverse", "column", "column-reverse"], detail: "flexbox" },
  { name: "flex-wrap", values: ["nowrap", "wrap", "wrap-reverse"], detail: "flexbox" },
  { name: "justify-content", values: ["flex-start", "center", "flex-end", "space-between", "space-around", "space-evenly"], detail: "flexbox" },
  { name: "align-items", values: ["stretch", "flex-start", "center", "flex-end", "baseline"], detail: "flexbox" },
  { name: "align-content", values: ["stretch", "flex-start", "center", "space-between"], detail: "flexbox" },
  { name: "align-self", values: ["auto", "flex-start", "center", "flex-end", "stretch"], detail: "flexbox" },
  { name: "order", values: ["0", "1", "-1"], detail: "flexbox" },
  { name: "grid-template-columns", values: ["1fr", "repeat(2, 1fr)", "repeat(auto-fit, minmax(16rem, 1fr))"], detail: "grid" },
  { name: "grid-template-rows", values: ["auto", "1fr", "repeat(3, auto)"], detail: "grid" },
  { name: "grid-column", values: ["1 / -1", "span 2", "auto"], detail: "grid" },
  { name: "grid-row", values: ["1 / -1", "span 2", "auto"], detail: "grid" },
  { name: "grid-area", values: ["auto", "1 / 1 / 2 / 2"], detail: "grid" },
  { name: "place-items", values: ["center", "start", "stretch"], detail: "grid" },
  { name: "grid-auto-flow", values: ["row", "column", "dense"], detail: "grid" },
  { name: "color", values: ["currentColor", "#1b1a16", "#0f766e", "var(--ink)"], detail: "color" },
  { name: "background", values: ["transparent", "#fffdf8", "none"], detail: "background" },
  { name: "background-color", values: ["transparent", "#fffdf8", "var(--surface)"], detail: "background" },
  { name: "background-image", values: ["none", "linear-gradient(135deg, #0f766e, #0b5f59)"], detail: "background" },
  { name: "background-size", values: ["cover", "contain", "100% 100%"], detail: "background" },
  { name: "background-position", values: ["center", "top left", "50% 50%"], detail: "background" },
  { name: "opacity", values: ["0", "0.5", "1"], detail: "effects" },
  { name: "font-family", values: ["system-ui, sans-serif", "Georgia, serif", "ui-monospace, monospace"], detail: "typography" },
  { name: "font-size", values: ["1rem", "1.125rem", "clamp(2rem, 5vw, 3rem)"], detail: "typography" },
  { name: "font-weight", values: ["400", "600", "700", "bold"], detail: "typography" },
  { name: "font-style", values: ["normal", "italic"], detail: "typography" },
  { name: "line-height", values: ["1.5", "1.6", "1.7"], detail: "typography" },
  { name: "letter-spacing", values: ["0.02em", "0.08em"], detail: "typography" },
  { name: "text-align", values: ["start", "center", "end", "justify"], detail: "typography" },
  { name: "text-decoration", values: ["none", "underline"], detail: "typography" },
  { name: "text-transform", values: ["none", "uppercase", "lowercase"], detail: "typography" },
  { name: "text-wrap", values: ["wrap", "balance", "pretty"], detail: "typography" },
  { name: "list-style", values: ["none", "disc", "decimal"], detail: "typography" },
  { name: "top", values: ["0", "1rem", "50%"], detail: "position" },
  { name: "right", values: ["0", "1rem", "50%"], detail: "position" },
  { name: "bottom", values: ["0", "1rem", "50%"], detail: "position" },
  { name: "left", values: ["0", "1rem", "50%"], detail: "position" },
  { name: "z-index", values: ["0", "1", "10", "100"], detail: "stacking" },
  { name: "inset", values: ["0", "1rem"], detail: "position" },
  { name: "aspect-ratio", values: ["1", "16 / 9", "4 / 3"], detail: "size" },
  { name: "object-fit", values: ["cover", "contain", "fill"], detail: "media" },
  { name: "box-shadow", values: ["none", "0 10px 30px rgb(0 0 0 / 12%)"], detail: "effects" },
  { name: "filter", values: ["none", "blur(4px)", "grayscale(1)"], detail: "effects" },
  { name: "transform", values: ["none", "translateY(-2px)", "scale(1.02)", "rotate(2deg)"], detail: "effects" },
  { name: "transition", values: ["none", "color 150ms ease", "transform 200ms ease"], detail: "motion" },
  { name: "animation", values: ["none", "fade 300ms ease"], detail: "motion" },
  { name: "cursor", values: ["pointer", "default", "not-allowed", "grab"], detail: "ui" },
  { name: "visibility", values: ["visible", "hidden"], detail: "ui" },
  { name: "content", values: ["\"\"", "none"], detail: "generated content" },
  { name: "outline", values: ["none", "2px solid currentColor"], detail: "a11y" },
  { name: "outline-offset", values: ["2px", "3px"], detail: "a11y" },
  { name: "scroll-behavior", values: ["auto", "smooth"], detail: "scroll" },
];

export const AT_RULES = [
  { name: "@media", insert: "@media (min-width: 48rem) {}", detail: "responsive" },
  { name: "@supports", insert: "@supports (display: grid) {}", detail: "feature query" },
  { name: "@container", insert: "@container (min-width: 30rem) {}", detail: "container query" },
  { name: "@keyframes", insert: "@keyframes fade {\n  from { opacity: 0; }\n  to { opacity: 1; }\n}", detail: "animation" },
  { name: "@layer", insert: "@layer components {}", detail: "cascade layers" },
  { name: "@property", insert: "@property --name {\n  syntax: \"<color>\";\n  inherits: false;\n  initial-value: black;\n}", detail: "registered property" },
  { name: "@font-face", insert: "@font-face {\n  font-family: \"Local\";\n  src: url(data:font/woff2;base64,);\n}", detail: "font" },
];

export const PSEUDOS = [
  ":hover",
  ":focus",
  ":focus-visible",
  ":active",
  ":visited",
  ":disabled",
  ":checked",
  ":first-child",
  ":last-child",
  ":nth-child()",
  ":nth-of-type()",
  ":not()",
  ":is()",
  ":where()",
  ":has()",
  "::before",
  "::after",
  "::marker",
  "::selection",
  "::placeholder",
];

export const FUNCTIONS = [
  { name: "var()", insert: "var()", cursorOffset: 4, detail: "custom property" },
  { name: "calc()", insert: "calc()", cursorOffset: 5, detail: "math" },
  { name: "clamp()", insert: "clamp()", cursorOffset: 6, detail: "math" },
  { name: "min()", insert: "min()", cursorOffset: 4, detail: "math" },
  { name: "max()", insert: "max()", cursorOffset: 4, detail: "math" },
  { name: "color-mix()", insert: "color-mix()", cursorOffset: 10, detail: "color" },
  { name: "rgb()", insert: "rgb()", cursorOffset: 4, detail: "color" },
  { name: "hsl()", insert: "hsl()", cursorOffset: 4, detail: "color" },
  { name: "oklch()", insert: "oklch()", cursorOffset: 6, detail: "color" },
  { name: "repeat()", insert: "repeat()", cursorOffset: 7, detail: "grid" },
  { name: "minmax()", insert: "minmax()", cursorOffset: 7, detail: "grid" },
];

export const PROPERTY_NAMES = new Set(CSS_PROPERTIES.map((property) => property.name));

export function getSuggestions(source, position, language = "css") {
  if (language !== "css") return { items: [], start: position, end: position, kind: null };

  const text = String(source ?? "");
  const cursor = Math.max(0, Math.min(Number(position) || 0, text.length));
  const context = detectContext(text, cursor);
  if (!context) return { items: [], start: cursor, end: cursor, kind: null };

  const prefix = context.word.toLowerCase();
  let items = [];

  if (context.kind === "at-rule") {
    const atPrefix = prefix.replace(/^@/, "");
    items = AT_RULES.filter((rule) =>
      rule.name.toLowerCase().replace(/^@/, "").startsWith(atPrefix)
    ).map((rule) => ({
        label: rule.name,
        detail: rule.detail,
        insertText: rule.insert,
        kind: "at-rule",
        cursorOffset: rule.insert.length,
      }));
  } else if (context.kind === "selector") {
    items = [];
  } else if (context.kind === "pseudo") {
    items = PSEUDOS.filter((pseudo) =>
      pseudo.replace(/^:+/, "").toLowerCase().startsWith(prefix)
    ).map((pseudo) => ({
      label: pseudo,
      detail: "selector",
      insertText: pseudo,
      kind: "pseudo",
      cursorOffset: pseudo.endsWith("()") ? pseudo.length - 1 : pseudo.length,
    }));
  } else if (context.kind === "value") {
    const property = CSS_PROPERTIES.find((entry) => entry.name === context.property);
    const values = property?.values ?? [];
    items = values
      .filter((value) => value.toLowerCase().includes(prefix))
      .map((value) => ({
        label: value,
        detail: context.property,
        insertText: value,
        kind: "value",
        cursorOffset: value.length,
      }));

    const functions = FUNCTIONS.filter((fn) => fn.name.toLowerCase().startsWith(prefix))
      .map((fn) => ({
        label: fn.name,
        detail: fn.detail,
        insertText: fn.insert,
        kind: "function",
        cursorOffset: fn.cursorOffset,
      }));
    items = [...items, ...functions];
  } else {
    const properties = CSS_PROPERTIES.filter((property) => property.name.startsWith(prefix))
      .map((property) => ({
        label: property.name,
        detail: property.detail,
        insertText: `${property.name}: `,
        kind: "property",
        cursorOffset: property.name.length + 2,
      }));

    const functions = FUNCTIONS.filter((fn) => fn.name.toLowerCase().startsWith(prefix))
      .map((fn) => ({
        label: fn.name,
        detail: fn.detail,
        insertText: fn.insert,
        kind: "function",
        cursorOffset: fn.cursorOffset,
      }));

    items = [...properties, ...functions];
  }

  items = items.slice(0, 12);
  return { items, start: context.start, end: cursor, kind: context.kind };
}

export function detectContext(source, position) {
  const text = String(source ?? "");
  const before = text.slice(0, position);

  if (insideCommentOrString(text, position)) return null;

  let depth = 0;
  let parentheses = 0;
  let blockStart = -1;
  let declarationStart = 0;
  let lastColon = -1;

  for (let index = 0; index < position; index += 1) {
    const char = text[index];

    if (char === "\\") {
      index += 1;
      continue;
    }
    if (char === '"' || char === "'") {
      const quote = char;
      index += 1;
      while (index < position && text[index] !== quote) {
        if (text[index] === "\\") index += 1;
        index += 1;
      }
      continue;
    }
    if (char === "/" && text[index + 1] === "*") {
      index += 2;
      while (index < position && !(text[index] === "*" && text[index + 1] === "/")) index += 1;
      index += 1;
      continue;
    }

    if (char === "(") parentheses += 1;
    else if (char === ")") parentheses = Math.max(0, parentheses - 1);
    else if (char === "{" && parentheses === 0) {
      depth += 1;
      blockStart = index;
      declarationStart = index + 1;
      lastColon = -1;
    } else if (char === "}" && parentheses === 0) {
      depth = Math.max(0, depth - 1);
      declarationStart = index + 1;
      lastColon = -1;
    } else if (char === ";" && parentheses === 0) {
      declarationStart = index + 1;
      lastColon = -1;
    } else if (char === ":" && parentheses === 0 && depth > 0) {
      lastColon = index;
    }
  }

  const wordMatch = /[-\w@:]*$/.exec(before);
  const word = wordMatch?.[0] ?? "";
  const start = position - word.length;

  if (word.startsWith("@") || /@[-\w]*$/.test(before)) {
    return { kind: "at-rule", word: word.replace(/^@/, ""), start: before.lastIndexOf("@"), property: null };
  }

  if (depth === 0) {
    const pseudoMatch = /(::?)([-\w]*)$/.exec(before);
    if (pseudoMatch) {
      return {
        kind: "pseudo",
        word: pseudoMatch[2],
        start: position - pseudoMatch[0].length,
        property: null,
      };
    }
    return { kind: "selector", word: "", start: position, property: null };
  }

  if (lastColon >= declarationStart) {
    const property = before.slice(declarationStart, lastColon).trim().toLowerCase();
    if (/^[-\w]+$/.test(property)) {
      return { kind: "value", word, start, property };
    }
  }

  return { kind: "property", word, start, property: null };
}

function insideCommentOrString(text, position) {
  let quote = null;
  let comment = false;

  for (let index = 0; index < position; index += 1) {
    const char = text[index];

    if (comment) {
      if (char === "*" && text[index + 1] === "/") {
        comment = false;
        index += 1;
      }
      continue;
    }
    if (quote) {
      if (char === "\\") index += 1;
      else if (char === quote) quote = null;
      continue;
    }

    if (char === "/" && text[index + 1] === "*") {
      comment = true;
      index += 1;
    } else if (char === '"' || char === "'") {
      quote = char;
    }
  }

  return Boolean(quote || comment);
}
