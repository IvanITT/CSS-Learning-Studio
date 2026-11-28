import { h, icon } from "../core/dom.js";

export function sectionHead(title, action = null, iconName = null) {
  return h(
    "div",
    { class: "section-head" },
    h("h2", {}, iconName ? icon(iconName) : null, h("span", { text: title })),
    action
  );
}

export function cardHead(title, action = null) {
  return h(
    "div",
    { class: "card-head" },
    h("h2", { text: title }),
    action
  );
}
