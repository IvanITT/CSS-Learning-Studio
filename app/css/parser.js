/**
 * Tolerant CSS parser.
 *
 * Goal: understand selectors, declarations and common at-rules well enough to
 * evaluate exercises and explain syntax problems. It is not a full CSS
 * validator and never throws on malformed input.
 *
 * Output:
 * {
 *   type: "stylesheet",
 *   rules: [ rule | at-rule ],
 *   diagnostics: [{ severity, code, message, line, column, offset }]
 * }
 *
 * rule:      { type:"rule", selectors, selectorList, declarations, nested, line, column }
 * at-rule:   { type:"at-rule", name, prelude, rules, declarations, line, column }
 * declaration: { type:"declaration", property, value, important, line, column }
 */

const NESTED_AT_RULES = new Set([
  "media",
  "supports",
  "container",
  "layer",
  "scope",
  "starting-style",
  "document",
  "keyframes",
  "-webkit-keyframes",
  "font-feature-values",
]);

const DECLARATION_AT_RULES = new Set([
  "font-face",
  "page",
  "property",
  "counter-style",
  "font-palette-values",
  "viewport",
]);

export function parseCss(source) {
  const parser = new Parser(String(source ?? ""));
  return parser.parse();
}

class Parser {
  constructor(source) {
    this.source = source;
    this.length = source.length;
    this.index = 0;
    this.diagnostics = [];
    this.lineStarts = [0];

    for (let i = 0; i < source.length; i += 1) {
      if (source[i] === "\n") this.lineStarts.push(i + 1);
    }
  }

  parse() {
    const rules = this.parseRules(false, null);
    return {
      type: "stylesheet",
      rules,
      diagnostics: this.diagnostics,
    };
  }

  parseRules(stopOnBrace, openOffset) {
    const rules = [];

    while (this.index < this.length) {
      this.skipWhitespaceAndComments();
      if (this.index >= this.length) break;

      const char = this.source[this.index];

      if (char === "}") {
        if (stopOnBrace) {
          this.index += 1;
          return rules;
        }
        this.error("unexpected-brace", "Unexpected closing brace", this.index);
        this.index += 1;
        continue;
      }

      if (char === "@") {
        const atRule = this.parseAtRule();
        if (atRule) rules.push(atRule);
        continue;
      }

      const rule = this.parseRule();
      if (rule) rules.push(rule);
    }

    if (stopOnBrace && openOffset !== null) {
      this.error("unclosed-block", "Block is not closed before the end of the stylesheet", openOffset);
    }

    return rules;
  }

  parseAtRule() {
    const start = this.index;
    this.index += 1; // @
    const name = this.readIdentifier();

    if (!name) {
      this.error("invalid-at-rule", "At-rule without a name", start);
      this.recoverToDelimiter();
      return null;
    }

    const prelude = this.scanUntil(["{", ";", "}"]);
    const atRule = {
      type: "at-rule",
      name: name.toLowerCase(),
      prelude: prelude.text.trim(),
      rules: null,
      declarations: null,
      line: this.position(start).line,
      column: this.position(start).column,
      offset: start,
    };

    if (prelude.terminator === ";") {
      this.index += 1;
      return atRule;
    }

    if (prelude.terminator === "{") {
      const blockStart = this.index;
      this.index += 1;

      if (NESTED_AT_RULES.has(atRule.name)) {
        atRule.rules = this.parseRules(true, blockStart);
      } else if (DECLARATION_AT_RULES.has(atRule.name)) {
        atRule.declarations = this.parseDeclarationBlock(blockStart);
      } else {
        // Unknown at-rules: preserve declarations when possible. If it clearly
        // contains nested rules, the declaration parser will report them as
        // malformed, but the rest of the stylesheet remains usable.
        atRule.declarations = this.parseDeclarationBlock(blockStart);
      }
      return atRule;
    }

    if (prelude.terminator === "}") {
      this.error("unclosed-at-rule", `@${name} is missing a block or semicolon`, start);
      return atRule;
    }

    this.error("unclosed-at-rule", `@${name} is not closed`, start);
    return atRule;
  }

  parseRule() {
    const start = this.index;
    const prelude = this.scanUntil(["{", ";", "}"]);
    const selectorText = prelude.text.trim();

    if (prelude.terminator !== "{") {
      if (selectorText) {
        this.error("invalid-rule", "Rule has no declaration block", start);
      }
      if (prelude.terminator === ";") this.index += 1;
      return null;
    }

    this.index += 1;
    const blockStart = this.index;
    const block = this.parseDeclarationBlock(blockStart);

    if (!selectorText) {
      this.error("empty-selector", "Rule has an empty selector", start);
    }

    return {
      type: "rule",
      selectors: selectorText,
      selectorList: splitSelectors(selectorText),
      declarations: block.declarations,
      nested: block.nested,
      line: this.position(start).line,
      column: this.position(start).column,
      offset: start,
    };
  }

  parseDeclarationBlock(openOffset) {
    const declarations = [];
    const nested = [];

    while (this.index < this.length) {
      this.skipWhitespaceAndComments();
      if (this.index >= this.length) break;

      if (this.source[this.index] === "}") {
        this.index += 1;
        return { declarations, nested };
      }

      if (this.source[this.index] === "@") {
        const atRule = this.parseAtRule();
        if (atRule) nested.push(atRule);
        continue;
      }

      const start = this.index;
      const segment = this.scanUntil([";", "{", "}"]);

      if (segment.terminator === "{") {
        // Nested qualified rule (CSS Nesting).
        this.index += 1;
        const block = this.parseDeclarationBlock(this.index - 1);
        const selectors = segment.text.trim();
        if (selectors) {
          nested.push({
            type: "rule",
            selectors,
            selectorList: splitSelectors(selectors),
            declarations: block.declarations,
            nested: block.nested,
            line: this.position(start).line,
            column: this.position(start).column,
            offset: start,
            isNested: true,
          });
        }
        continue;
      }

      if (segment.text.trim()) {
        const declaration = this.parseDeclaration(segment.text, start);
        if (declaration) declarations.push(declaration);
      }

      if (segment.terminator === ";") {
        this.index += 1;
        continue;
      }

      if (segment.terminator === "}") {
        continue;
      }

      if (segment.terminator === "") {
        this.error("unclosed-block", "Declaration block is not closed", openOffset);
        break;
      }
    }

    if (this.index >= this.length) {
      this.error("unclosed-block", "Declaration block is not closed", openOffset);
    }

    return { declarations, nested };
  }

  parseDeclaration(text, start) {
    const colon = findTopLevelColon(text);
    if (colon === -1) {
      this.error("missing-colon", "Declaration has no colon", start);
      return null;
    }

    const property = text.slice(0, colon).trim();
    let value = text.slice(colon + 1).trim();

    if (!property) {
      this.error("empty-property", "Declaration has an empty property", start);
      return null;
    }

    if (!/^(--[A-Za-z0-9_-]+|-?[A-Za-z][A-Za-z0-9-]*)$/.test(property)) {
      this.error("invalid-property", `Invalid property name: ${property}`, start);
      return null;
    }

    let important = false;
    const importantMatch = value.match(/!\s*important\s*$/i);
    if (importantMatch) {
      important = true;
      value = value.slice(0, importantMatch.index).trim();
    }

    if (!value) {
      this.warning("empty-value", `Property ${property} has an empty value`, start);
    }

    const position = this.position(start);
    return {
      type: "declaration",
      property,
      value,
      important,
      line: position.line,
      column: position.column,
      offset: start,
    };
  }

  readIdentifier() {
    const start = this.index;
    while (this.index < this.length && /[A-Za-z0-9_-]/.test(this.source[this.index])) {
      this.index += 1;
    }
    return this.source.slice(start, this.index);
  }

  skipWhitespaceAndComments() {
    while (this.index < this.length) {
      const char = this.source[this.index];

      if (char === " " || char === "\t" || char === "\n" || char === "\r" || char === "\f") {
        this.index += 1;
        continue;
      }

      if (char === "/" && this.source[this.index + 1] === "*") {
        const start = this.index;
        this.index += 2;
        while (
          this.index < this.length &&
          !(this.source[this.index] === "*" && this.source[this.index + 1] === "/")
        ) {
          this.index += 1;
        }
        if (this.index < this.length) {
          this.index += 2;
        } else {
          this.error("unclosed-comment", "Comment is not closed", start);
        }
        continue;
      }

      break;
    }
  }

  scanUntil(stopChars) {
    const start = this.index;
    let text = "";
    let parentheses = 0;
    let brackets = 0;

    while (this.index < this.length) {
      const char = this.source[this.index];
      const next = this.source[this.index + 1];

      if (char === "/" && next === "*") {
        const commentStart = this.index;
        this.index += 2;
        while (
          this.index < this.length &&
          !(this.source[this.index] === "*" && this.source[this.index + 1] === "/")
        ) {
          this.index += 1;
        }
        if (this.index < this.length) {
          this.index += 2;
        } else {
          this.error("unclosed-comment", "Comment is not closed", commentStart);
        }
        text += " ";
        continue;
      }

      if (char === '"' || char === "'") {
        text += this.readString(char);
        continue;
      }

      if (char === "(") {
        parentheses += 1;
        text += char;
        this.index += 1;
        continue;
      }

      if (char === ")") {
        if (parentheses > 0) parentheses -= 1;
        text += char;
        this.index += 1;
        continue;
      }

      if (char === "[") {
        brackets += 1;
        text += char;
        this.index += 1;
        continue;
      }

      if (char === "]") {
        if (brackets > 0) brackets -= 1;
        text += char;
        this.index += 1;
        continue;
      }

      if (parentheses === 0 && brackets === 0 && stopChars.includes(char)) {
        return { text, terminator: char };
      }

      if (char === "\\") {
        text += char;
        this.index += 1;
        if (this.index < this.length) {
          text += this.source[this.index];
          this.index += 1;
        }
        continue;
      }

      text += char;
      this.index += 1;
    }

    return { text, terminator: "" };
  }

  readString(quote) {
    const start = this.index;
    this.index += 1;
    let result = quote;

    while (this.index < this.length) {
      const char = this.source[this.index];

      if (char === "\\") {
        result += char;
        this.index += 1;
        if (this.index < this.length) {
          result += this.source[this.index];
          this.index += 1;
        }
        continue;
      }

      if (char === quote) {
        result += char;
        this.index += 1;
        return result;
      }

      if (char === "\n") {
        this.error("unclosed-string", "String is not closed before a line break", start);
        return result;
      }

      result += char;
      this.index += 1;
    }

    this.error("unclosed-string", "String is not closed", start);
    return result;
  }

  recoverToDelimiter() {
    while (this.index < this.length && ![";", "{", "}", "@"].includes(this.source[this.index])) {
      this.index += 1;
    }
    if (this.source[this.index] === ";") this.index += 1;
  }

  error(code, message, offset) {
    this.diagnostics.push({ severity: "error", code, message, ...this.position(offset) });
  }

  warning(code, message, offset) {
    this.diagnostics.push({ severity: "warning", code, message, ...this.position(offset) });
  }

  position(offset) {
    let low = 0;
    let high = this.lineStarts.length - 1;
    while (low <= high) {
      const mid = Math.floor((low + high) / 2);
      if (this.lineStarts[mid] <= offset) low = mid + 1;
      else high = mid - 1;
    }
    const lineIndex = Math.max(0, high);
    return {
      line: lineIndex + 1,
      column: offset - this.lineStarts[lineIndex] + 1,
      offset,
    };
  }
}

export function splitSelectors(text) {
  const selectors = [];
  let current = "";
  let parentheses = 0;
  let brackets = 0;
  let quote = null;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (quote) {
      current += char;
      if (char === "\\" && i + 1 < text.length) {
        current += text[i + 1];
        i += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      current += char;
      continue;
    }

    if (char === "(") parentheses += 1;
    if (char === ")") parentheses = Math.max(0, parentheses - 1);
    if (char === "[") brackets += 1;
    if (char === "]") brackets = Math.max(0, brackets - 1);

    if (char === "," && parentheses === 0 && brackets === 0) {
      if (current.trim()) selectors.push(normalizeSelector(current));
      current = "";
      continue;
    }

    current += char;
  }

  if (current.trim()) selectors.push(normalizeSelector(current));
  return selectors;
}

export function normalizeSelector(selector) {
  let value = String(selector ?? "")
    .replace(/\/\*[\s\S]*?\*\//g, " ")
    .replace(/\s+/g, " ")
    .trim();

  let result = "";
  let parentheses = 0;
  let brackets = 0;
  let quote = null;

  for (let i = 0; i < value.length; i += 1) {
    const char = value[i];

    if (quote) {
      result += char;
      if (char === "\\" && i + 1 < value.length) {
        result += value[i + 1];
        i += 1;
      } else if (char === quote) {
        quote = null;
      }
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      result += char;
      continue;
    }

    if (char === "(") parentheses += 1;
    if (char === ")") parentheses = Math.max(0, parentheses - 1);
    if (char === "[") brackets += 1;
    if (char === "]") brackets = Math.max(0, brackets - 1);

    if (parentheses === 0 && brackets === 0 && [">", "+", "~"].includes(char)) {
      result = result.replace(/\s+$/, "");
      result += ` ${char} `;
      while (i + 1 < value.length && /\s/.test(value[i + 1])) i += 1;
      continue;
    }

    result += char;
  }

  return result.replace(/\s+/g, " ").trim();
}

export function flattenRules(ast, context = []) {
  const output = [];
  for (const node of ast?.rules ?? []) {
    if (node.type === "rule") {
      output.push({ rule: node, context });
      if (node.nested?.length) {
        output.push(...flattenRules({ rules: node.nested }, context));
      }
    } else if (node.type === "at-rule") {
      const nextContext = [...context, { name: node.name, prelude: node.prelude }];
      if (node.rules?.length) {
        output.push(...flattenRules({ rules: node.rules }, nextContext));
      }
    }
  }
  return output;
}

export function findDeclarations(ast, selector) {
  const wanted = normalizeSelector(selector);
  const matches = [];

  for (const entry of flattenRules(ast)) {
    if (entry.rule.selectorList?.includes(wanted)) {
      for (const declaration of entry.rule.declarations ?? []) {
        matches.push({ ...declaration, context: entry.context, rule: entry.rule });
      }
    }
  }

  return matches;
}

export function findAtRules(ast, name) {
  const found = [];
  const wanted = name.toLowerCase();

  function walk(nodes) {
    for (const node of nodes ?? []) {
      if (node.type === "at-rule") {
        if (node.name === wanted) found.push(node);
        if (node.rules?.length) walk(node.rules);
      } else if (node.type === "rule" && node.nested?.length) {
        walk(node.nested);
      }
    }
  }

  walk(ast?.rules);
  return found;
}

export function hasSyntaxErrors(ast) {
  return (ast?.diagnostics ?? []).some((item) => item.severity === "error");
}

function findTopLevelColon(text) {
  let parentheses = 0;
  let brackets = 0;
  let quote = null;

  for (let i = 0; i < text.length; i += 1) {
    const char = text[i];

    if (quote) {
      if (char === "\\" && i + 1 < text.length) i += 1;
      else if (char === quote) quote = null;
      continue;
    }

    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }

    if (char === "(") parentheses += 1;
    if (char === ")") parentheses = Math.max(0, parentheses - 1);
    if (char === "[") brackets += 1;
    if (char === "]") brackets = Math.max(0, brackets - 1);

    if (char === ":" && parentheses === 0 && brackets === 0) return i;
  }

  return -1;
}
