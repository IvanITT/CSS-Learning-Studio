import {
  buildEvaluationDocument,
  containsExternalResource,
  sanitizeHtml,
} from "../../app/simulator/sanitize.js";
import { createPreview } from "../../app/simulator/preview.js";
import { createEvaluationContext } from "../../app/evaluator/frame.js";

window.__securityResults = { done: false, passed: 0, failed: 0, results: [] };
const body = document.getElementById("results");
const summary = document.getElementById("summary");

const maliciousHtml = `
  <main>
    <script>window.__securityPwned = 1;</script>
    <img src="x" onerror="window.__securityPwned = 2">
    <a href="javascript:window.__securityPwned=3">bad</a>
    <a href="https://example.com/">external</a>
    <iframe src="https://example.com/"></iframe>
    <object data="x"></object><embed src="x"><base href="https://example.com/">
    <meta http-equiv="refresh" content="0;url=https://example.com/">
    <form action="https://example.com/"><button formaction="javascript:alert(1)">send</button></form>
  </main>`;

run().catch((error) => {
  record("auditoría", false, String(error.stack ?? error));
  finish();
});

async function run() {
  await check("Saneamiento elimina scripts y tags peligrosos", () => {
    const safe = sanitizeHtml(maliciousHtml);
    assert(!/<script\b|<iframe\b|<object\b|<embed\b|<base\b|<meta\b/i.test(safe), safe);
    assert(!/\son[a-z]+\s*=/i.test(safe), safe);
    assert(!/javascript:/i.test(safe), safe);
    assert(!/https?:\/\//i.test(safe), safe);
  });

  await check("Saneamiento conserva contenido semántico", () => {
    const safe = sanitizeHtml('<main><h1>Hola</h1><p>Texto</p><a href="#local">Local</a></main>');
    assert(safe.includes("<h1>Hola</h1>"), safe);
    assert(safe.includes('href="#local"'), safe);
  });

  await check("CSP de evaluación bloquea scripts y red", () => {
    const documentHtml = buildEvaluationDocument({ html: maliciousHtml, css: "" });
    assert(documentHtml.includes("script-src 'none'"), documentHtml);
    assert(documentHtml.includes("connect-src 'none'"), documentHtml);
    assert(documentHtml.includes("frame-src 'none'"), documentHtml);
    assert(documentHtml.includes("form-action 'none'"), documentHtml);
    assert(documentHtml.includes("base-uri 'none'"), documentHtml);
  });

  await check("Recursos CSS externos se detectan", () => {
    assert(containsExternalResource("a{background:url(https://example.com/x.png)}"));
    assert(containsExternalResource('@import url("//example.com/x.css");'));
    assert(!containsExternalResource("a{background:url(data:image/svg+xml;base64,AA==)}"));
  });

  await check("Vista previa usa sandbox opaco", async () => {
    const preview = createPreview({ title: "Audit preview" });
    document.body.append(preview.element);
    preview.render({ html: maliciousHtml, css: "" });
    await waitForLoad(preview.iframe);
    assert(preview.iframe.getAttribute("sandbox") === "", preview.iframe.outerHTML);
    assert(preview.iframe.getAttribute("referrerpolicy") === "no-referrer");
    let opaque = false;
    try {
      const doc = preview.iframe.contentDocument;
      if (!doc) opaque = true;
      else {
        assert(!doc.querySelector("script"));
        try {
          preview.iframe.contentWindow.parent.document;
        } catch {
          opaque = true;
        }
      }
    } catch {
      opaque = true;
    }
    assert(opaque, "La vista previa pudo acceder al documento padre");
    preview.element.remove();
  });

  await check("Evaluación no ejecuta HTML del alumno", async () => {
    const context = await createEvaluationContext({
      html: maliciousHtml,
      css: "",
      viewport: { width: 800, height: 600 },
    });
    try {
      assert(context.win.__securityPwned === undefined, "El script del alumno se ejecutó");
      assert(!context.doc.querySelector("script"));
      assert(!context.doc.querySelector("[onerror]"));
      assert(!context.doc.querySelector("iframe, object, embed, base, meta[http-equiv='refresh']"));
      const frame = [...document.querySelectorAll("iframe")].find(
        (item) => item.getAttribute("aria-hidden") === "true"
      );
      assert(frame, "No se encontró el iframe de evaluación");
      const sandbox = frame.getAttribute("sandbox");
      assert(sandbox === "allow-same-origin", sandbox);
      assert(!sandbox.includes("allow-scripts"), sandbox);
      assert(!sandbox.includes("allow-forms"), sandbox);
      assert(!sandbox.includes("allow-top-navigation"), sandbox);
    } finally {
      context.dispose();
    }
  });

  await check("Cabeceras de seguridad del servidor", async () => {
    const response = await fetch("/", { cache: "no-store" });
    const csp = response.headers.get("content-security-policy") ?? "";
    assert(response.headers.get("x-content-type-options") === "nosniff");
    assert(response.headers.get("referrer-policy") === "no-referrer");
    assert(csp.includes("default-src 'self'"), csp);
    assert(csp.includes("script-src 'self'"), csp);
    assert(csp.includes("connect-src 'self'"), csp);
    assert(csp.includes("object-src 'none'"), csp);
    assert(csp.includes("base-uri 'none'"), csp);
  });

  await check("Servidor rechaza métodos y rutas fuera de raíz", async () => {
    const post = await fetch("/", { method: "POST" });
    assert(post.status === 405, `POST ${post.status}`);
    const traversal = await fetch("/%2e%2e%2fpackage.json", { cache: "no-store" });
    assert([403, 404].includes(traversal.status), `traversal ${traversal.status}`);
  });

  await check("CSP bloquea fetch externo", async () => {
    let blocked = false;
    try {
      await fetch("https://example.com/", { mode: "no-cors", cache: "no-store" });
    } catch {
      blocked = true;
    }
    assert(blocked, "La CSP permitió una petición externa");
  });

  await check("JSON de contenido malformado produce error controlado", async () => {
    const originalFetch = window.fetch;
    try {
      window.fetch = async () => new Response("{", { status: 200, headers: { "Content-Type": "application/json" } });
      const { loadContent, ContentError } = await import("../../app/content/loader.js");
      let error = null;
      try {
        await loadContent();
      } catch (caught) {
        error = caught;
      }
      assert(error instanceof ContentError, "No se lanzó ContentError");
      assert(error.code === "invalid-json", `Código: ${error.code}`);
    } finally {
      window.fetch = originalFetch;
    }
  });

  await check("Contenido ausente produce error HTTP controlado", async () => {
    const originalFetch = window.fetch;
    try {
      window.fetch = async () => new Response("missing", { status: 404 });
      const { loadContent, ContentError } = await import("../../app/content/loader.js");
      let error = null;
      try {
        await loadContent();
      } catch (caught) {
        error = caught;
      }
      assert(error instanceof ContentError, "No se lanzó ContentError");
      assert(error.code === "http-error", `Código: ${error.code}`);
    } finally {
      window.fetch = originalFetch;
    }
  });

  await check("No hay recursos de red externos", () => {
    const external = performance.getEntriesByType("resource").filter((entry) => {
      if (entry.name.startsWith("data:")) return false;
      try {
        return new URL(entry.name).origin !== location.origin;
      } catch {
        return true;
      }
    });
    assert(external.length === 0, external.map((entry) => entry.name).join(", "));
  });

  finish();
}

async function check(name, fn) {
  try {
    await fn();
    record(name, true, "Correcto");
  } catch (error) {
    record(name, false, String(error.message ?? error));
  }
}

function record(name, pass, detail) {
  window.__securityResults.results.push({ name, pass, detail });
  if (pass) window.__securityResults.passed += 1;
  else window.__securityResults.failed += 1;
  const row = document.createElement("tr");
  row.append(
    cell(name),
    cell(pass ? "PASS" : "FAIL", pass ? "pass" : "fail"),
    cell(detail)
  );
  body.append(row);
}

function finish() {
  const failed = window.__securityResults.failed;
  summary.textContent = failed
    ? `${failed} comprobaciones fallidas de ${window.__securityResults.results.length}`
    : `PASS: ${window.__securityResults.passed} comprobaciones de seguridad`;
  summary.className = failed ? "fail" : "pass";
  document.title = failed ? "FAIL — Seguridad" : "PASS — Seguridad";
  window.__securityResults.done = true;
}

function waitForLoad(frame) {
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => reject(new Error("Timeout de vista previa")), 5000);
    frame.addEventListener("load", () => {
      clearTimeout(timer);
      resolve();
    }, { once: true });
  });
}

function assert(condition, detail) {
  if (!condition) throw new Error(detail || "Condición falsa");
}

function cell(text, className = "") {
  const element = document.createElement("td");
  element.textContent = text;
  if (className) element.className = className;
  return element;
}
