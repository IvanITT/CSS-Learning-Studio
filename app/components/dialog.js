import { h, icon } from "../core/dom.js";
import { t } from "../i18n/i18n.js";

/**
 * Accessible native dialog. Resolves with the chosen action value, or null when
 * dismissed with Escape, the close button, or a backdrop click.
 */
export function openDialog({
  title,
  content,
  actions = [],
  initialFocus = null,
  wide = false,
} = {}) {
  const dialog = h("dialog", {
    class: `dialog${wide ? " dialog-wide" : ""}`,
    "aria-labelledby": "dialog-title",
  });
  const closeButton = h(
    "button",
    {
      type: "button",
      class: "btn-icon dialog-close",
      "aria-label": t("dialog.close"),
    },
    icon("close")
  );

  const footer = h(
    "div",
    { class: "dialog-foot" },
    ...actions.map((action) =>
      h(
        "button",
        {
          type: "button",
          class: `btn ${action.variant ?? ""}`.trim(),
          "data-value": action.value,
        },
        action.label
      )
    )
  );

  const body = h(
    "div",
    { class: "dialog-body" },
    Array.isArray(content) ? content : content ? [content] : []
  );

  dialog.append(
    h(
      "div",
      { class: "dialog-head" },
      h("h2", { id: "dialog-title", text: title }),
      closeButton
    ),
    body,
    footer
  );

  document.body.append(dialog);

  return new Promise((resolve) => {
    let settled = false;
    const finish = (value) => {
      if (settled) return;
      settled = true;
      if (dialog.open) dialog.close();
      dialog.remove();
      resolve(value);
    };

    closeButton.addEventListener("click", () => finish(null));
    footer.addEventListener("click", (event) => {
      const button = event.target.closest("button[data-value]");
      if (button) finish(button.getAttribute("data-value"));
    });
    dialog.addEventListener("cancel", (event) => {
      event.preventDefault();
      finish(null);
    });
    dialog.addEventListener("click", (event) => {
      if (event.target === dialog) finish(null);
    });

    dialog.showModal();
    if (initialFocus) {
      requestAnimationFrame(() => {
        try {
          initialFocus.focus();
        } catch {
          // Ignore focus errors; the dialog still works with keyboard.
        }
      });
    }
  });
}

export function confirmDialog({
  title,
  message,
  confirmLabel,
  cancelLabel,
  danger = false,
} = {}) {
  return openDialog({
    title,
    content: h("p", { text: message }),
    actions: [
      { label: cancelLabel ?? t("common.cancel"), value: "cancel", variant: "btn-ghost" },
      {
        label: confirmLabel ?? t("common.confirm"),
        value: "confirm",
        variant: danger ? "btn-danger" : "btn-primary",
      },
    ],
  }).then((value) => value === "confirm");
}
