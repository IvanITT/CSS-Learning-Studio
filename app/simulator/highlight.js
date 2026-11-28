/**
 * Lightweight syntax highlighting. It intentionally tolerates incomplete code
 * while the learner is typing; unmatched braces never throw.
 */

export function highlightCss(source) {
  const text = String(source ?? "");
  const fragment = document.createDocumentFragment();
  let index = 0;
  let depth = 0;
  let expectProperty = false;

  const add = (className, value) => {
    if (!value) return;
    if (!className) {
      fragment.append(document.createTextNode(value));
      return;
    }
    const span = document.createElement("span");
    span.className = `token-${className}`;
    span.textContent = value;
    fragment.append(span);
  };

  while (index < text.length) {
    const char = text[index];

    if (char === "/" && text[index + 1] === "*") {
      const end = text.indexOf("*/", index + 2);
      const stop = end === -1 ? text.length : end + 2;
      add("comment", text.slice(index, stop));
      index = stop;
      continue;
    }

    if (char === '"' || char === "'") {
      const stop = readStringEnd(text, index, char);
      add("string", text.slice(index, stop));
      index = stop;
      continue;
    }

    if (char === "@") {
      const match = /^@[-\w]+/.exec(text.slice(index));
      if (match) {
        add("atrule", match[0]);
        index += match[0].length;
        continue;
      }
    }

    if (depth === 0) {
      if (char === "{") {
        add("punct", char);
        depth += 1;
        expectProperty = true;
        index += 1;
        continue;
      }
      if (char === "}") {
        add("punct", char);
        depth = Math.max(0, depth - 1);
        index += 1;
        continue;
      }

      let stop = index;
      while (stop < text.length) {
        const current = text[stop];
        if (current === "{" || current === "}") break;
        if (current === "/" && text[stop + 1] === "*") break;
        if (current === '"' || current === "'") break;
        stop += 1;
      }
      if (stop > index) {
        add("selector", text.slice(index, stop));
        index = stop;
      }
      continue;
    }

    if (char === "}" || char === "{" || char === ";") {
      add("punct", char);
      if (char === "}") depth = Math.max(0, depth - 1);
      if (char === "{") depth += 1;
      expectProperty = char !== "}";
      index += 1;
      continue;
    }

    if (/\s/.test(char)) {
      let stop = index;
      while (stop < text.length && /\s/.test(text[stop])) stop += 1;
      add(null, text.slice(index, stop));
      index = stop;
      continue;
    }

    if (expectProperty) {
      const match = /^-{0,2}[A-Za-z_][\w-]*/.exec(text.slice(index));
      if (match) {
        let cursor = index + match[0].length;
        while (cursor < text.length && /[ \t]/.test(text[cursor])) cursor += 1;
        if (text[cursor] === ":") {
          add("property", match[0]);
          add(null, text.slice(index + match[0].length, cursor));
          add("punct", ":");
          expectProperty = false;
          index = cursor + 1;
          continue;
        }
      }

      let stop = index;
      while (stop < text.length && !["{", "}", ";"].includes(text[stop])) stop += 1;
      if (stop > index) {
        add("selector", text.slice(index, stop));
        index = stop;
        continue;
      }
    }

    if (char === "#") {
      const match = /^#[0-9a-fA-F]{3,8}\b/.exec(text.slice(index));
      if (match) {
        add("number", match[0]);
        index += match[0].length;
        continue;
      }
    }

    if (/\d/.test(char) || (char === "." && /\d/.test(text[index + 1]))) {
      const match = /^-?(?:\d+\.?\d*|\.\d+)(?:e[+-]?\d+)?/.exec(text.slice(index));
      if (match) {
        add("number", match[0]);
        index += match[0].length;
        const unit = /^[a-zA-Z%]+/.exec(text.slice(index));
        if (unit) {
          add("unit", unit[0]);
          index += unit[0].length;
        }
        continue;
      }
    }

    if (char === "!") {
      const match = /^!\s*important\b/i.exec(text.slice(index));
      if (match) {
        add("keyword", match[0]);
        index += match[0].length;
        continue;
      }
    }

    if (/[A-Za-z_-]/.test(char)) {
      const match = /^[A-Za-z_-][\w-]*/.exec(text.slice(index));
      if (match) {
        let cursor = index + match[0].length;
        while (cursor < text.length && /[ \t]/.test(text[cursor])) cursor += 1;
        if (text[cursor] === "(") {
          add("function", match[0]);
          add(null, text.slice(index + match[0].length, cursor));
          add("punct", "(");
          index = cursor + 1;
          continue;
        }
        add("value", match[0]);
        index += match[0].length;
        continue;
      }
    }

    add("punct", char);
    index += 1;
  }

  return fragment;
}

export function highlightHtml(source) {
  const text = String(source ?? "");
  const fragment = document.createDocumentFragment();
  let index = 0;

  const add = (className, value) => {
    if (!value) return;
    if (!className) {
      fragment.append(document.createTextNode(value));
      return;
    }
    const span = document.createElement("span");
    span.className = `token-${className}`;
    span.textContent = value;
    fragment.append(span);
  };

  while (index < text.length) {
    if (text.startsWith("<!--", index)) {
      const end = text.indexOf("-->", index + 4);
      const stop = end === -1 ? text.length : end + 3;
      add("comment", text.slice(index, stop));
      index = stop;
      continue;
    }

    if (text[index] === "<") {
      const end = findTagEnd(text, index);
      const tag = text.slice(index, end);

      add("punct", "<");
      let cursor = 1;
      if (tag[cursor] === "/") {
        add("punct", "/");
        cursor += 1;
      }
      if (tag[cursor] === "!") {
        add("keyword", tag.slice(cursor));
        index = end;
        continue;
      }

      const nameMatch = /^[A-Za-z][\w:-]*/.exec(tag.slice(cursor));
      if (nameMatch) {
        add("selector", nameMatch[0]);
        cursor += nameMatch[0].length;
      }

      while (cursor < tag.length - 1) {
        const rest = tag.slice(cursor);
        const leading = /^\s+/.exec(rest);
        if (!leading) {
          add("punct", tag.slice(cursor, tag.length - 1));
          break;
        }
        add(null, leading[0]);
        cursor += leading[0].length;

        const nameMatch = /^[A-Za-z_:][\w:.-]*/.exec(tag.slice(cursor));
        if (!nameMatch) {
          add("punct", tag.slice(cursor, tag.length - 1));
          break;
        }
        add("property", nameMatch[0]);
        cursor += nameMatch[0].length;

        const equals = /^\s*=\s*/.exec(tag.slice(cursor));
        if (equals) {
          add(null, equals[0]);
          cursor += equals[0].length;

          const quote = tag[cursor];
          if (quote === '"' || quote === "'") {
            const stop = readStringEnd(tag, cursor, quote);
            add("punct", quote);
            add("string", tag.slice(cursor + 1, stop - 1));
            add("punct", tag.slice(stop - 1, stop));
            cursor = stop;
          } else {
            const value = /^[^\s>/]+/.exec(tag.slice(cursor));
            if (value) {
              add("string", value[0]);
              cursor += value[0].length;
            }
          }
        }
      }

      add("punct", ">");
      index = end;
      continue;
    }

    let stop = text.indexOf("<", index);
    if (stop === -1) stop = text.length;
    add(null, text.slice(index, stop));
    index = stop;
  }

  return fragment;
}

function readStringEnd(text, start, quote) {
  let index = start + 1;
  while (index < text.length) {
    if (text[index] === "\\") {
      index += 2;
      continue;
    }
    if (text[index] === quote) return index + 1;
    index += 1;
  }
  return text.length;
}

function findTagEnd(text, start) {
  let index = start + 1;
  let quote = null;
  while (index < text.length) {
    const char = text[index];
    if (quote) {
      if (char === quote) quote = null;
    } else if (char === '"' || char === "'") {
      quote = char;
    } else if (char === ">") {
      return index + 1;
    }
    index += 1;
  }
  return text.length;
}
