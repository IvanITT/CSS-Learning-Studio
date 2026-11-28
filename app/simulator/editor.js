import { h, icon } from "../core/dom.js";
import { t } from "../i18n/i18n.js";
import { highlightCss, highlightHtml } from "./highlight.js";
import { getSuggestions } from "./completions.js";
import { formatCss } from "./format.js";
import { parseCss } from "../css/parser.js";

let editorCounter = 0;

/**
 * Lightweight editor: a transparent textarea over a highlighted layer, plus a
 * synchronized gutter, find/replace, local autocomplete and a conservative
 * formatter. Limits are documented in DESIGN_SYSTEM and Settings: no
 * multi-cursor, minimap, folding, extensions or LSP.
 */
export function createEditor({
  value = "",
  language = "css",
  readOnly = false,
  label = "Editor",
  onChange = null,
  onCursor = null,
  onRun = null,
  onSave = null,
  onCheck = null,
  onFormat = null,
}) {
  const instanceId = `editor-${++editorCounter}`;
  const code = h("code");
  const highlight = h(
    "pre",
    { class: "editor-highlight", "aria-hidden": "true" },
    code
  );

  const gutterInner = h("div", { class: "editor-gutter-inner" });
  const gutter = h(
    "div",
    { class: "editor-gutter", "aria-hidden": "true" },
    gutterInner
  );

  const textarea = h("textarea", {
    class: "editor-input",
    spellcheck: "false",
    autocapitalize: "off",
    autocomplete: "off",
    autocorrect: "off",
    wrap: "off",
    "aria-label": label,
    "aria-autocomplete": "list",
    "aria-haspopup": "listbox",
    "aria-controls": `${instanceId}-suggestions`,
    readonly: readOnly || null,
    "aria-readonly": readOnly ? "true" : null,
  });
  textarea.value = String(value ?? "");
  textarea.setSelectionRange(0, 0);

  const scroll = h("div", { class: "editor-scroll" }, highlight, textarea);

  /* Search and replace ---------------------------------------------------- */
  const findInput = h("input", {
    type: "search",
    class: "editor-search-input",
    placeholder: t("editor.findPlaceholder"),
    "aria-label": t("editor.find"),
    autocomplete: "off",
    spellcheck: "false",
  });
  const replaceInput = h("input", {
    type: "search",
    class: "editor-search-input",
    placeholder: t("editor.replacePlaceholder"),
    "aria-label": t("editor.replace"),
    autocomplete: "off",
    spellcheck: "false",
  });
  const searchCount = h("span", { class: "editor-search-count", "aria-live": "polite" });
  const caseButton = h(
    "button",
    {
      type: "button",
      class: "editor-search-toggle",
      "aria-pressed": "false",
      "aria-label": t("editor.caseSensitive"),
      title: t("editor.caseSensitive"),
    },
    "Aa"
  );
  const prevButton = h(
    "button",
    { type: "button", class: "btn-icon editor-search-btn", "aria-label": t("editor.prev"), title: t("editor.prev") },
    icon("chevron-up")
  );
  const nextButton = h(
    "button",
    { type: "button", class: "btn-icon editor-search-btn", "aria-label": t("editor.next"), title: t("editor.next") },
    icon("chevron-down")
  );
  const closeSearchButton = h(
    "button",
    { type: "button", class: "btn-icon editor-search-btn", "aria-label": t("editor.close"), title: t("editor.close") },
    icon("close")
  );
  const toggleReplaceButton = h(
    "button",
    {
      type: "button",
      class: "btn-icon editor-search-btn",
      "aria-label": t("editor.toggleReplace"),
      title: t("editor.toggleReplace"),
      "aria-expanded": "false",
    },
    icon("chevron-down")
  );
  const replaceOneButton = h("button", {
    type: "button",
    class: "editor-search-action",
    text: t("editor.replaceOne"),
  });
  const replaceAllButton = h("button", {
    type: "button",
    class: "editor-search-action",
    text: t("editor.replaceAll"),
  });

  const replaceRow = h(
    "div",
    { class: "editor-search-row", hidden: true },
    replaceInput,
    replaceOneButton,
    replaceAllButton
  );
  const searchBar = h(
    "div",
    { class: "editor-search", hidden: true, role: "search", "aria-label": t("editor.search") },
    h(
      "div",
      { class: "editor-search-row" },
      findInput,
      searchCount,
      caseButton,
      prevButton,
      nextButton,
      toggleReplaceButton,
      closeSearchButton
    ),
    replaceRow
  );

  /* Autocomplete ---------------------------------------------------------- */
  const autocomplete = h("div", {
    id: `${instanceId}-suggestions`,
    class: "editor-autocomplete",
    role: "listbox",
    "aria-label": t("editor.suggestions"),
    hidden: true,
  });

  const element = h("div", { class: "editor-body" }, gutter, scroll, searchBar, autocomplete);

  let matches = [];
  let matchIndex = -1;
  let caseSensitive = false;
  let searchVisible = false;
  let replaceVisible = false;
  let suggestionResult = null;
  let selectedSuggestion = 0;
  let suggestionTimer = null;
  let suppressAutocompleteUntil = 0;
  let autocompleteVisible = false;

  const measureCanvas = document.createElement("canvas");
  const measureContext = measureCanvas.getContext("2d");

  function refreshHighlight() {
    code.replaceChildren(
      language === "html" ? highlightHtml(textarea.value) : highlightCss(textarea.value)
    );
  }

  function updateGutter() {
    const lineCount = textarea.value.split("\n").length;
    const fragment = document.createDocumentFragment();
    for (let line = 1; line <= lineCount; line += 1) {
      fragment.append(h("div", { text: String(line) }));
    }
    gutterInner.replaceChildren(fragment);
  }

  function syncScroll() {
    highlight.style.transform = `translate(${-textarea.scrollLeft}px, ${-textarea.scrollTop}px)`;
    gutterInner.style.transform = `translateY(${-textarea.scrollTop}px)`;
  }

  function getCursor() {
    const before = textarea.value.slice(0, textarea.selectionStart);
    const line = before.split("\n").length;
    const column = before.length - before.lastIndexOf("\n");
    return { line, column, position: textarea.selectionStart };
  }

  function emitCursor() {
    if (onCursor) onCursor(getCursor());
  }

  function emitChange() {
    refreshHighlight();
    updateGutter();
    emitCursor();
    if (searchVisible) buildMatches();
    if (onChange) onChange(textarea.value);
    scheduleAutocomplete();
  }

  function insertText(text, caretOffset = text.length) {
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    textarea.setRangeText(text, start, end, "end");
    const caret = start + caretOffset;
    textarea.setSelectionRange(caret, caret);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    return caret;
  }

  function indentSelection() {
    const valueText = textarea.value;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const lineStart = valueText.lastIndexOf("\n", start - 1) + 1;
    const lineEnd = valueText.indexOf("\n", end);
    const stop = lineEnd === -1 ? valueText.length : lineEnd;
    const block = valueText.slice(lineStart, stop);
    const indented = block
      .split("\n")
      .map((line) => (line ? `  ${line}` : line))
      .join("\n");

    textarea.setRangeText(indented, lineStart, stop, "select");
    textarea.setSelectionRange(lineStart, lineStart + indented.length);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function outdentSelection() {
    const valueText = textarea.value;
    const start = textarea.selectionStart;
    const end = textarea.selectionEnd;
    const lineStart = valueText.lastIndexOf("\n", start - 1) + 1;
    const lineEnd = valueText.indexOf("\n", end);
    const stop = lineEnd === -1 ? valueText.length : lineEnd;
    const block = valueText.slice(lineStart, stop);
    const outdented = block
      .split("\n")
      .map((line) => {
        if (line.startsWith("  ")) return line.slice(2);
        if (line.startsWith(" ") || line.startsWith("\t")) return line.slice(1);
        return line;
      })
      .join("\n");

    if (outdented === block) return;
    textarea.setRangeText(outdented, lineStart, stop, "select");
    textarea.setSelectionRange(lineStart, lineStart + outdented.length);
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function handleEnter() {
    const valueText = textarea.value;
    const start = textarea.selectionStart;
    const lineStart = valueText.lastIndexOf("\n", start - 1) + 1;
    const currentLine = valueText.slice(lineStart, start);
    const indent = (/^[ \t]*/.exec(currentLine) ?? [""])[0];
    const trimmed = currentLine.trimEnd();

    if (trimmed.endsWith("{")) {
      const insertion = `\n${indent}  \n${indent}`;
      insertText(insertion, 1 + indent.length + 2);
      return true;
    }

    insertText(`\n${indent}`);
    return true;
  }

  /* Find / replace -------------------------------------------------------- */
  function openSearch(withReplace = false) {
    hideAutocomplete();
    searchVisible = true;
    searchBar.hidden = false;
    replaceVisible = withReplace;
    replaceRow.hidden = !withReplace;
    toggleReplaceButton.setAttribute("aria-expanded", withReplace ? "true" : "false");

    const selected = textarea.value.slice(textarea.selectionStart, textarea.selectionEnd);
    if (selected && !selected.includes("\n")) findInput.value = selected;

    buildMatches();
    findInput.focus();
    findInput.select();
  }

  function closeSearch() {
    searchVisible = false;
    searchBar.hidden = true;
    matches = [];
    matchIndex = -1;
    updateSearchCount();
    textarea.focus({ preventScroll: true });
  }

  function buildMatches() {
    const query = findInput.value;
    matches = [];
    matchIndex = -1;

    if (query) {
      const haystack = caseSensitive ? textarea.value : textarea.value.toLowerCase();
      const needle = caseSensitive ? query : query.toLowerCase();
      let offset = 0;
      while (offset <= haystack.length) {
        const found = haystack.indexOf(needle, offset);
        if (found === -1) break;
        matches.push({ start: found, end: found + needle.length });
        offset = found + Math.max(1, needle.length);
      }
      if (matches.length) {
        matchIndex = 0;
        selectMatch();
      }
    }

    updateSearchCount();
  }

  function updateSearchCount() {
    searchCount.textContent = matches.length
      ? `${matchIndex + 1}/${matches.length}`
      : findInput.value
        ? "0/0"
        : "";
  }

  function selectMatch() {
    if (matchIndex < 0 || !matches[matchIndex]) return;
    const match = matches[matchIndex];
    textarea.setSelectionRange(match.start, match.end);
    const line = textarea.value.slice(0, match.start).split("\n").length - 1;
    textarea.scrollTop = Math.max(0, line * 22 - textarea.clientHeight / 2);
    syncScroll();
    emitCursor();
  }

  function stepMatch(direction) {
    if (!matches.length) buildMatches();
    if (!matches.length) return;
    matchIndex = (matchIndex + direction + matches.length) % matches.length;
    selectMatch();
    updateSearchCount();
  }

  function replaceCurrent() {
    if (!matches.length) buildMatches();
    if (matchIndex < 0 || !matches[matchIndex]) return;
    const match = matches[matchIndex];
    textarea.setRangeText(replaceInput.value, match.start, match.end, "end");
    suppressAutocompleteUntil = Date.now() + 500;
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    buildMatches();
  }

  function replaceAllMatches() {
    if (!findInput.value) return;
    const escaped = findInput.value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    const expression = new RegExp(escaped, caseSensitive ? "g" : "gi");
    const found = textarea.value.match(expression);
    if (!found) return;
    textarea.value = textarea.value.replace(expression, () => replaceInput.value);
    textarea.setSelectionRange(0, 0);
    suppressAutocompleteUntil = Date.now() + 500;
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    buildMatches();
  }

  findInput.addEventListener("input", buildMatches);
  findInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      stepMatch(event.shiftKey ? -1 : 1);
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
    } else if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === "h") {
      event.preventDefault();
      replaceVisible = !replaceVisible;
      replaceRow.hidden = !replaceVisible;
      toggleReplaceButton.setAttribute("aria-expanded", replaceVisible ? "true" : "false");
      if (replaceVisible) replaceInput.focus();
    }
  });

  replaceInput.addEventListener("keydown", (event) => {
    if (event.key === "Enter") {
      event.preventDefault();
      replaceCurrent();
    } else if (event.key === "Escape") {
      event.preventDefault();
      closeSearch();
    }
  });

  caseButton.addEventListener("click", () => {
    caseSensitive = !caseSensitive;
    caseButton.setAttribute("aria-pressed", caseSensitive ? "true" : "false");
    buildMatches();
  });
  prevButton.addEventListener("click", () => stepMatch(-1));
  nextButton.addEventListener("click", () => stepMatch(1));
  closeSearchButton.addEventListener("click", closeSearch);
  toggleReplaceButton.addEventListener("click", () => {
    replaceVisible = !replaceVisible;
    replaceRow.hidden = !replaceVisible;
    toggleReplaceButton.setAttribute("aria-expanded", replaceVisible ? "true" : "false");
    if (replaceVisible) replaceInput.focus();
  });
  replaceOneButton.addEventListener("click", replaceCurrent);
  replaceAllButton.addEventListener("click", replaceAllMatches);

  /* Autocomplete ---------------------------------------------------------- */
  function scheduleAutocomplete(explicit = false) {
    if (readOnly || language !== "css" || searchVisible) return hideAutocomplete();
    if (Date.now() < suppressAutocompleteUntil) return hideAutocomplete();
    if (!explicit) {
      const previous = textarea.value[textarea.selectionStart - 1] ?? "";
      if (!/[-\w@:]/.test(previous)) return hideAutocomplete();
    }

    if (suggestionTimer) clearTimeout(suggestionTimer);
    suggestionTimer = setTimeout(() => {
      suggestionTimer = null;
      showAutocomplete(explicit);
    }, explicit ? 0 : 110);
  }

  function showAutocomplete(explicit) {
    if (readOnly || language !== "css") return;
    const result = getSuggestions(textarea.value, textarea.selectionStart, language);
    if (!result.items.length) return hideAutocomplete();
    if (!explicit && result.start === textarea.selectionStart) return hideAutocomplete();

    suggestionResult = result;
    selectedSuggestion = 0;
    autocomplete.replaceChildren(
      ...result.items.map((item, index) =>
        h(
          "div",
          {
            class: `editor-autocomplete-item${index === 0 ? " is-selected" : ""}`,
            role: "option",
            id: `${instanceId}-suggestion-${index}`,
            "aria-selected": index === 0 ? "true" : "false",
          },
          h("span", { class: "ac-kind", text: item.kind.slice(0, 1).toUpperCase() }),
          h("span", { class: "ac-label", text: item.label }),
          h("span", { class: "ac-detail", text: item.detail })
        )
      )
    );

    autocomplete.hidden = false;
    autocompleteVisible = true;
    positionAutocomplete();
    textarea.setAttribute("aria-activedescendant", `${instanceId}-suggestion-0`);

    for (const [index, option] of [...autocomplete.children].entries()) {
      option.addEventListener("mousedown", (event) => {
        event.preventDefault();
        acceptSuggestion(index);
      });
      option.addEventListener("mouseenter", () => selectSuggestion(index));
    }
  }

  function selectSuggestion(index) {
    if (!suggestionResult) return;
    selectedSuggestion = Math.max(0, Math.min(index, suggestionResult.items.length - 1));
    for (const [itemIndex, option] of [...autocomplete.children].entries()) {
      const selected = itemIndex === selectedSuggestion;
      option.classList.toggle("is-selected", selected);
      option.setAttribute("aria-selected", selected ? "true" : "false");
    }
    textarea.setAttribute("aria-activedescendant", `${instanceId}-suggestion-${selectedSuggestion}`);
    const selected = autocomplete.children[selectedSuggestion];
    selected?.scrollIntoView({ block: "nearest" });
  }

  function acceptSuggestion(index = selectedSuggestion) {
    if (!suggestionResult?.items[index]) return;
    const item = suggestionResult.items[index];
    const { start, end } = suggestionResult;
    textarea.focus({ preventScroll: true });
    textarea.setRangeText(item.insertText, start, end, "end");
    const caret = start + (item.cursorOffset ?? item.insertText.length);
    textarea.setSelectionRange(caret, caret);
    suppressAutocompleteUntil = Date.now() + 450;
    hideAutocomplete();
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
  }

  function hideAutocomplete() {
    if (suggestionTimer) clearTimeout(suggestionTimer);
    suggestionTimer = null;
    autocompleteVisible = false;
    autocomplete.hidden = true;
    autocomplete.replaceChildren();
    suggestionResult = null;
    textarea.removeAttribute("aria-activedescendant");
  }

  function positionAutocomplete() {
    const style = getComputedStyle(textarea);
    const valueText = textarea.value.slice(0, textarea.selectionStart);
    const lineText = valueText.slice(valueText.lastIndexOf("\n") + 1);
    const lineIndex = valueText.split("\n").length - 1;
    const lineHeight = parseFloat(style.lineHeight) || 22;
    const paddingLeft = parseFloat(style.paddingLeft) || 16;
    const paddingTop = parseFloat(style.paddingTop) || 12;

    if (measureContext) {
      measureContext.font = `${style.fontSize} ${style.fontFamily}`;
    }
    const textWidth = measureContext ? measureContext.measureText(lineText).width : 0;
    const gutterWidth = gutter.offsetWidth;
    const left = Math.max(
      8,
      Math.min(
        element.clientWidth - 266,
        gutterWidth + paddingLeft + textWidth - textarea.scrollLeft
      )
    );
    let top = paddingTop + (lineIndex + 1) * lineHeight - textarea.scrollTop;
    if (top + 230 > element.clientHeight) {
      top = Math.max(8, top - 230);
    }
    autocomplete.style.left = `${left}px`;
    autocomplete.style.top = `${top}px`;
  }

  /* Keyboard -------------------------------------------------------------- */
  textarea.addEventListener("input", emitChange);
  textarea.addEventListener("scroll", () => {
    syncScroll();
    if (autocompleteVisible) positionAutocomplete();
  }, { passive: true });
  textarea.addEventListener("click", () => {
    emitCursor();
    hideAutocomplete();
  });
  textarea.addEventListener("keyup", emitCursor);
  textarea.addEventListener("select", emitCursor);
  textarea.addEventListener("blur", () => {
    setTimeout(() => {
      if (!autocomplete.contains(document.activeElement)) hideAutocomplete();
    }, 120);
  });

  textarea.addEventListener("keydown", (event) => {
    const mod = event.ctrlKey || event.metaKey;

    if (mod && !event.shiftKey && event.key.toLowerCase() === "f") {
      event.preventDefault();
      openSearch(false);
      return;
    }
    if (mod && !event.shiftKey && event.key.toLowerCase() === "h") {
      event.preventDefault();
      openSearch(true);
      return;
    }
    if (mod && event.shiftKey && event.key.toLowerCase() === "f") {
      event.preventDefault();
      if (onFormat) onFormat();
      return;
    }
    if (mod && (event.key === " " || event.key === "Spacebar")) {
      event.preventDefault();
      scheduleAutocomplete(true);
      return;
    }

    if (autocompleteVisible) {
      if (event.key === "ArrowDown") {
        event.preventDefault();
        selectSuggestion(selectedSuggestion + 1);
        return;
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        selectSuggestion(selectedSuggestion - 1);
        return;
      }
      if (event.key === "Enter" || event.key === "Tab") {
        event.preventDefault();
        acceptSuggestion();
        return;
      }
      if (event.key === "Escape") {
        event.preventDefault();
        hideAutocomplete();
        return;
      }
    }

    if (mod && event.key === "Enter" && event.shiftKey) {
      event.preventDefault();
      if (onCheck) onCheck();
      return;
    }
    if (mod && event.key === "Enter") {
      event.preventDefault();
      if (onRun) onRun();
      return;
    }
    if (mod && event.key.toLowerCase() === "s") {
      event.preventDefault();
      if (onSave) onSave();
      return;
    }

    if (readOnly) return;

    if (event.key === "Tab") {
      event.preventDefault();
      if (event.shiftKey) outdentSelection();
      else if (textarea.selectionStart !== textarea.selectionEnd) indentSelection();
      else insertText("  ");
      return;
    }

    if (event.key === "Enter" && !event.altKey && !mod) {
      event.preventDefault();
      handleEnter();
    }

    if (event.key === "Escape") hideAutocomplete();
  });

  function setValue(next, { silent = false } = {}) {
    textarea.value = String(next ?? "");
    textarea.setSelectionRange(0, 0);
    hideAutocomplete();
    refreshHighlight();
    updateGutter();
    syncScroll();
    if (searchVisible) buildMatches();
    if (!silent) emitCursor();
  }

  function setCursor(line, column = 1) {
    const lines = textarea.value.split("\n");
    const safeLine = Math.min(Math.max(1, line), lines.length);
    let offset = 0;
    for (let index = 0; index < safeLine - 1; index += 1) {
      offset += lines[index].length + 1;
    }
    offset += Math.max(0, Math.min(column - 1, lines[safeLine - 1].length));
    textarea.focus({ preventScroll: true });
    textarea.setSelectionRange(offset, offset);
    textarea.scrollTop = Math.max(0, (safeLine - 1) * 22 - textarea.clientHeight / 2);
    syncScroll();
    emitCursor();
  }

  function formatSource() {
    const ast = parseCss(textarea.value);
    if (ast.diagnostics.some((item) => item.severity === "error")) {
      return { ok: false, reason: "syntax" };
    }
    const formatted = formatCss(textarea.value);
    if (formatted === textarea.value) {
      return { ok: true, changed: false };
    }
    suppressAutocompleteUntil = Date.now() + 500;
    textarea.value = formatted;
    textarea.setSelectionRange(0, 0);
    refreshHighlight();
    updateGutter();
    syncScroll();
    hideAutocomplete();
    textarea.dispatchEvent(new Event("input", { bubbles: true }));
    return { ok: true, changed: true };
  }

  function focus() {
    textarea.focus({ preventScroll: true });
  }

  refreshHighlight();
  updateGutter();

  return {
    element,
    textarea,
    getValue: () => textarea.value,
    setValue,
    setCursor,
    focus,
    refresh: emitChange,
    getCursor,
    openSearch,
    closeSearch,
    formatSource,
    openAutocomplete: () => {
      textarea.focus({ preventScroll: true });
      scheduleAutocomplete(true);
    },
    isSearchOpen: () => searchVisible,
  };
}
