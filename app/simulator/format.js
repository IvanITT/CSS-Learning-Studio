/**
 * Conservative CSS formatter.
 *
 * It normalizes indentation and spacing around braces, semicolons and colons,
 * but it does not reorder declarations, rewrite values, or parse full grammar.
 * Strings, comments, url(), functions and parentheses are preserved.
 */
export function formatCss(source) {
  const text = String(source ?? "").replace(/\r\n?/g, "\n");
  let output = "";
  let index = 0;
  let depth = 0;
  let parentheses = 0;
  let lineStart = true;

  const indent = () => "  ".repeat(Math.max(0, depth));
  const newline = () => {
    output = output.replace(/[ \t]+$/g, "");
    if (!output.endsWith("\n")) output += "\n";
    lineStart = true;
  };
  const append = (value) => {
    if (!value) return;
    if (lineStart) {
      output += indent();
      lineStart = false;
    }
    output += value;
  };
  const trimSpaces = () => {
    output = output.replace(/[ \t]+$/g, "");
  };

  while (index < text.length) {
    const char = text[index];
    const next = text[index + 1];

    if (char === "/" && next === "*") {
      const end = text.indexOf("*/", index + 2);
      const stop = end === -1 ? text.length : end + 2;
      const comment = text.slice(index, stop).trim();
      if (!lineStart) newline();
      append(comment);
      newline();
      index = stop;
      continue;
    }

    if (char === '"' || char === "'") {
      const start = index;
      index += 1;
      while (index < text.length) {
        if (text[index] === "\\") {
          index += 2;
          continue;
        }
        if (text[index] === char) {
          index += 1;
          break;
        }
        index += 1;
      }
      append(text.slice(start, index));
      continue;
    }

    if (char === "(") {
      parentheses += 1;
      append(char);
      index += 1;
      continue;
    }
    if (char === ")") {
      parentheses = Math.max(0, parentheses - 1);
      append(char);
      index += 1;
      continue;
    }

    if (char === "{" && parentheses === 0) {
      trimSpaces();
      if (!/\s$/.test(output) && output && !output.endsWith("\n")) output += " ";
      append("{");
      depth += 1;
      newline();
      index += 1;
      continue;
    }

    if (char === "}" && parentheses === 0) {
      depth = Math.max(0, depth - 1);
      trimSpaces();
      if (!lineStart) newline();
      append("}");
      newline();
      index += 1;
      continue;
    }

    if (char === ";" && parentheses === 0) {
      append(";");
      newline();
      index += 1;
      continue;
    }

    if (char === ":" && parentheses === 0) {
      if (depth > 0 && isDeclarationColon(text, index, output)) {
        trimSpaces();
        append(":");
        index += 1;
        while (index < text.length && /[ \t]/.test(text[index])) index += 1;
        append(" ");
      } else {
        append(":");
        index += 1;
      }
      continue;
    }

    if (char === ",") {
      trimSpaces();
      append(", ");
      index += 1;
      while (index < text.length && /[ \t]/.test(text[index])) index += 1;
      continue;
    }

    if (char === " " || char === "\t") {
      if (!lineStart && !/\s$/.test(output)) output += " ";
      index += 1;
      continue;
    }

    if (char === "\n") {
      if (!lineStart) newline();
      index += 1;
      continue;
    }

    append(char);
    index += 1;
  }

  return (
    output
      .split("\n")
      .map((line) => line.replace(/[ \t]+$/g, ""))
      .join("\n")
      .replace(/\n{3,}/g, "\n\n")
      .trim() + "\n"
  );
}

function isDeclarationColon(text, index, output) {
  const lineStart = output.lastIndexOf("\n") + 1;
  const line = output.slice(lineStart).trim();
  if (!/^(--[-\w]+|-?[A-Za-z][-\w]*)$/.test(line)) return false;

  let parentheses = 0;
  let quote = null;
  for (let cursor = index + 1; cursor < text.length; cursor += 1) {
    const char = text[cursor];

    if (quote) {
      if (char === "\\") cursor += 1;
      else if (char === quote) quote = null;
      continue;
    }
    if (char === '"' || char === "'") {
      quote = char;
      continue;
    }
    if (char === "/" && text[cursor + 1] === "*") {
      const end = text.indexOf("*/", cursor + 2);
      cursor = end === -1 ? text.length : end + 1;
      continue;
    }
    if (char === "(") {
      parentheses += 1;
    } else if (char === ")") {
      parentheses = Math.max(0, parentheses - 1);
    } else if (parentheses === 0) {
      if (char === "{") return false;
      if (char === ";" || char === "}") return true;
    }
  }

  return true;
}
