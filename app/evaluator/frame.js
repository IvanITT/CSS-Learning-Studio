/**
 * Hidden evaluation frame.
 *
 * sandbox="allow-same-origin" lets the parent read the document, computed
 * styles, and geometry. It is used WITHOUT allow-scripts on purpose: learner
 * HTML/CSS cannot execute code. The injected CSP blocks network, forms, frames,
 * and external resources. Never add allow-scripts here.
 */

import { buildEvaluationDocument } from "../simulator/sanitize.js";

export class EvaluationFrameError extends Error {
  constructor(code, message) {
    super(message);
    this.name = "EvaluationFrameError";
    this.code = code;
  }
}

export async function createEvaluationContext({
  html = "",
  css = "",
  lang = "es",
  viewport = { width: 1024, height: 768 },
  waitMs = 0,
} = {}) {
  const width = clampViewport(viewport.width, 240, 1920);
  const height = clampViewport(viewport.height, 320, 1400);

  const frame = document.createElement("iframe");
  frame.setAttribute("sandbox", "allow-same-origin");
  frame.setAttribute("aria-hidden", "true");
  frame.setAttribute("tabindex", "-1");
  frame.setAttribute("title", "Evaluation frame");
  frame.style.position = "fixed";
  frame.style.left = "-10000px";
  frame.style.top = "0";
  frame.style.width = `${width}px`;
  frame.style.height = `${height}px`;
  frame.style.border = "0";
  frame.style.opacity = "0";
  frame.style.pointerEvents = "none";

  const loaded = new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new EvaluationFrameError("frame-timeout", "Evaluation frame did not load"));
    }, 5000);

    frame.addEventListener(
      "load",
      () => {
        clearTimeout(timer);
        resolve();
      },
      { once: true }
    );
  });

  try {
    // Set srcdoc before insertion to avoid racing the initial about:blank load.
    frame.srcdoc = buildEvaluationDocument({ html, css, lang });
    document.body.append(frame);
    await loaded;

    const { win, doc } = await waitForSrcdocDocument(frame);

    if (!win || !doc) {
      throw new EvaluationFrameError(
        "frame-access",
        "The evaluation frame document is not accessible"
      );
    }

    if (doc.fonts?.ready) {
      await Promise.race([
        doc.fonts.ready,
        new Promise((resolve) => setTimeout(resolve, 1200)),
      ]);
    }

    await nextFrame(win);
    await nextFrame(win);

    if (waitMs > 0) {
      await new Promise((resolve) => setTimeout(resolve, Math.min(waitMs, 1500)));
    }

    const rootFontSize =
      parseFloat(win.getComputedStyle(doc.documentElement).fontSize) || 16;

    return {
      doc,
      win,
      viewport: { width, height },
      rootFontSize,
      query(selector) {
        try {
          return doc.querySelector(selector);
        } catch {
          return undefined;
        }
      },
      queryAll(selector) {
        try {
          return [...doc.querySelectorAll(selector)];
        } catch {
          return [];
        }
      },
      computed(element, property) {
        try {
          return win.getComputedStyle(element).getPropertyValue(property).trim();
        } catch {
          return "";
        }
      },
      style(element) {
        try {
          return win.getComputedStyle(element);
        } catch {
          return null;
        }
      },
      rect(element) {
        return element.getBoundingClientRect();
      },
      focus(element) {
        try {
          win.focus();
          element.focus({ preventScroll: true });
        } catch {
          // Focus checks degrade to a measurable failure, never a crash.
        }
        return doc.activeElement === element;
      },
      dispose() {
        frame.remove();
      },
    };
  } catch (error) {
    frame.remove();
    throw error;
  }
}

function clampViewport(value, min, max) {
  const number = Number(value);
  if (!Number.isFinite(number)) return 1024;
  return Math.min(max, Math.max(min, Math.round(number)));
}

async function waitForSrcdocDocument(frame, timeout = 4000) {
  const start = Date.now();
  while (Date.now() - start < timeout) {
    const doc = frame.contentDocument;
    if (doc && doc.URL === "about:srcdoc" && doc.readyState === "complete" && doc.body) {
      return { doc, win: frame.contentWindow };
    }
    await new Promise((resolve) => setTimeout(resolve, 25));
  }
  throw new EvaluationFrameError(
    "frame-access",
    "The evaluation frame did not reach an accessible srcdoc document"
  );
}

function nextFrame(win) {
  return new Promise((resolve) => {
    let settled = false;
    const finish = () => {
      if (settled) return;
      settled = true;
      resolve();
    };
    const timer = setTimeout(finish, 250);
    if (typeof win.requestAnimationFrame === "function") {
      win.requestAnimationFrame(() => {
        clearTimeout(timer);
        finish();
      });
    } else {
      clearTimeout(timer);
      finish();
    }
  });
}
