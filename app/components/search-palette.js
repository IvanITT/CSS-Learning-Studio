import { h, icon } from "../core/dom.js";
import { t, pick } from "../i18n/i18n.js";
import { searchIndex } from "../search/search.js";

const TYPE_LABELS = {
  module: "search.type.module",
  lesson: "search.type.lesson",
  exercise: "search.type.exercise",
  challenge: "search.type.challenge",
  reference: "search.type.reference",
};

export function openSearchPalette({ content }) {
  const existing = document.querySelector(".search-palette");
  if (existing) {
    existing.querySelector("input")?.focus();
    return existing;
  }

  const input = h("input", {
    type: "search",
    class: "input palette-input",
    placeholder: t("search.palettePlaceholder"),
    autocomplete: "off",
    "aria-label": t("search.label"),
    "aria-controls": "palette-results",
  });
  const results = h("ul", {
    id: "palette-results",
    class: "palette-results",
    role: "listbox",
    "aria-label": t("search.paletteResults"),
  });
  const status = h("div", { class: "palette-status", role: "status", "aria-live": "polite" });
  const allLink = h("a", { class: "btn btn-ghost btn-sm", href: "#/search" }, t("search.viewAll"), icon("arrow-right"));
  const closeButton = h(
    "button",
    { type: "button", class: "btn-icon dialog-close", "aria-label": t("dialog.close") },
    icon("close")
  );

  const dialog = h(
    "dialog",
    {
      class: "dialog search-palette",
      "aria-labelledby": "palette-title",
    },
    h(
      "div",
      { class: "palette-head" },
      h("h2", { id: "palette-title", text: t("search.title") }),
      closeButton
    ),
    h("div", { class: "palette-search" }, icon("search"), input),
    status,
    results,
    h("div", { class: "palette-foot" }, h("span", { text: t("search.paletteHint") }), allLink)
  );

  let visible = [];
  let active = -1;

  function render(query) {
    const value = query.trim();
    visible = value
      ? searchIndex(content.searchIndex, value, { limit: 8 }).results
      : [];
    active = visible.length ? 0 : -1;
    allLink.href = `#/search${value ? `?q=${encodeURIComponent(value)}` : ""}`;
    status.textContent = value
      ? t("search.paletteCount", { count: visible.length })
      : t("search.paletteIdle", { total: content.searchIndex.length });
    results.replaceChildren(
      ...(visible.length
        ? visible.map((entry, index) => paletteResult(entry, index))
        : [h("li", { class: "palette-empty", text: value ? t("search.noResultsTitle") : t("search.paletteIdle", { total: content.searchIndex.length }) })])
    );
    updateActive();
  }

  function paletteResult(entry, index) {
    const item = h(
      "button",
      {
        type: "button",
        class: "palette-result",
        id: `palette-option-${index}`,
        role: "option",
        "aria-selected": index === active ? "true" : "false",
      },
      h("span", { class: "palette-result-type", text: t(TYPE_LABELS[entry.type]) }),
      h("strong", { text: pick(entry.title) }),
      entry.summary ? h("span", { class: "palette-result-summary", text: pick(entry.summary) }) : null,
      icon("chevron-right")
    );
    item.addEventListener("click", () => openEntry(entry));
    return h("li", { role: "presentation" }, item);
  }

  function updateActive() {
    const items = [...results.querySelectorAll(".palette-result")];
    items.forEach((item, index) => {
      item.setAttribute("aria-selected", index === active ? "true" : "false");
      item.classList.toggle("is-active", index === active);
    });
    if (active >= 0) {
      input.setAttribute("aria-activedescendant", `palette-option-${active}`);
      items[active]?.scrollIntoView({ block: "nearest" });
    } else {
      input.removeAttribute("aria-activedescendant");
    }
  }

  function closePalette() {
    dialog.close();
    dialog.remove();
  }

  function openEntry(entry) {
    if (!entry) return;
    closePalette();
    window.location.hash = entry.url;
  }

  input.addEventListener("input", () => render(input.value));
  input.addEventListener("keydown", (event) => {
    if (event.key === "ArrowDown" && visible.length) {
      event.preventDefault();
      active = (active + 1) % visible.length;
      updateActive();
    } else if (event.key === "ArrowUp" && visible.length) {
      event.preventDefault();
      active = (active - 1 + visible.length) % visible.length;
      updateActive();
    } else if (event.key === "Enter") {
      event.preventDefault();
      if (active >= 0) openEntry(visible[active]);
      else if (input.value.trim()) {
        closePalette();
        window.location.hash = `#/search?q=${encodeURIComponent(input.value.trim())}`;
      }
    } else if (event.key === "Escape") {
      event.preventDefault();
      closePalette();
    }
  });
  closeButton.addEventListener("click", closePalette);
  allLink.addEventListener("click", closePalette);
  dialog.addEventListener("close", () => dialog.remove());

  document.body.append(dialog);
  dialog.showModal();
  render("");
  requestAnimationFrame(() => input.focus());
  return dialog;
}
