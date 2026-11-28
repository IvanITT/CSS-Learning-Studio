import { h, icon } from "../core/dom.js";
import { t } from "../i18n/i18n.js";

export function breadcrumb(items) {
  const children = [];
  items.forEach((item, index) => {
    if (index > 0) children.push(icon("chevron-right"));
    if (item.href) {
      children.push(h("a", { href: item.href, text: item.label }));
    } else {
      children.push(h("span", { text: item.label, "aria-current": "page" }));
    }
  });
  return h("nav", { class: "breadcrumb", "aria-label": t("nav.breadcrumb") }, ...children);
}

export function pageHead({ kicker, title, lead, actions = null }) {
  return h(
    "div",
    { class: "page-head" },
    h(
      "div",
      {},
      kicker ? h("div", { class: "page-kicker", text: kicker }) : null,
      h("h1", { text: title }),
      lead ? h("p", { text: lead }) : null
    ),
    actions
  );
}

export function difficultyBadge(level) {
  const variants = {
    beginner: "badge-ok",
    intermediate: "badge-warn",
    advanced: "badge-ember",
  };
  return h("span", {
    class: `badge ${variants[level] ?? ""}`.trim(),
    text: t(`exercise.level.${level ?? "beginner"}`),
  });
}

export function familyBadge(family) {
  return h("span", {
    class: "badge",
    text: t(`exercise.family.${family ?? "declarations"}`),
  });
}

export function statusBadge(completed, fallbackKey = "exercise.notPassedLabel") {
  return h("span", {
    class: `badge ${completed ? "badge-ok" : ""}`.trim(),
    text: completed ? t("exercise.passLabel") : t(fallbackKey),
  });
}

export function emptyState({ iconName = "info", title, body = null, action = null }) {
  return h(
    "div",
    { class: "empty-state" },
    icon(iconName),
    h("h2", { text: title }),
    body ? h("p", { text: body }) : null,
    action
  );
}

export function errorState({ title, body, action = null }) {
  return h(
    "div",
    { class: "empty-state", role: "alert" },
    icon("alert"),
    h("h2", { text: title }),
    body ? h("p", { text: body }) : null,
    action
  );
}

export function reasonMessage(result) {
  const reason = result?.reason ?? "check-error";
  const params = {
    measured: result?.measured ?? "—",
    expected: result?.expected ?? "—",
    ...(result?.params ?? {}),
  };
  params.measured = result?.measured ?? params.measured;
  params.expected = result?.expected ?? params.expected;
  const key = String(reason).replace(/-([a-z])/g, (_, letter) => letter.toUpperCase());
  return t(`check.${key}`, params);
}

export function iconText(name, text) {
  return h("span", {}, icon(name), h("span", { text }));
}
