/**
 * Zero-dependency static server for CSS Learning Studio.
 *
 * - Binds only to loopback (127.0.0.1).
 * - Serves files inside this project directory, never outside it.
 * - Sends no-store so local edits are visible immediately.
 * - Adds a strict CSP as defense in depth.
 */

import http from "node:http";
import { createReadStream, promises as fs } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { spawn } from "node:child_process";

const ROOT = path.resolve(fileURLToPath(new URL("..", import.meta.url)));
const HOST = "127.0.0.1";
const START_PORT = Number(process.env.PORT || 4173);
const MAX_PORT_ATTEMPTS = 20;

const CSP = [
  "default-src 'self'",
  "script-src 'self'",
  "style-src 'self' 'unsafe-inline'",
  "img-src 'self' data:",
  "media-src 'self' data:",
  "font-src 'self' data:",
  "connect-src 'self'",
  "frame-src 'self' data:",
  "object-src 'none'",
  "base-uri 'none'",
  "form-action 'none'",
].join("; ");

const MIME = new Map([
  [".html", "text/html; charset=utf-8"],
  [".htm", "text/html; charset=utf-8"],
  [".js", "text/javascript; charset=utf-8"],
  [".mjs", "text/javascript; charset=utf-8"],
  [".css", "text/css; charset=utf-8"],
  [".json", "application/json; charset=utf-8"],
  [".svg", "image/svg+xml"],
  [".png", "image/png"],
  [".jpg", "image/jpeg"],
  [".jpeg", "image/jpeg"],
  [".webp", "image/webp"],
  [".ico", "image/x-icon"],
  [".woff2", "font/woff2"],
  [".txt", "text/plain; charset=utf-8"],
  [".md", "text/markdown; charset=utf-8"],
]);

function send404(response) {
  const body = `<!DOCTYPE html>
<html lang="es"><head><meta charset="utf-8"><title>404</title>
<style>body{font-family:system-ui,sans-serif;padding:3rem;color:#1c1b17;background:#f6f2e9}code{background:#ece5d8;padding:.1em .35em;border-radius:4px}</style>
</head><body><h1>404 · Recurso no encontrado</h1>
<p>La ruta solicitada no existe en el proyecto. Vuelve a <a href="/">la aplicación</a>.</p></body></html>`;
  response.writeHead(404, {
    "Content-Type": "text/html; charset=utf-8",
    "Content-Length": Buffer.byteLength(body),
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Content-Security-Policy": CSP,
  });
  response.end(body);
}

async function handleRequest(request, response) {
  if (request.method !== "GET" && request.method !== "HEAD") {
    response.writeHead(405, { Allow: "GET, HEAD", "Content-Type": "text/plain; charset=utf-8" });
    response.end("Method not allowed");
    return;
  }

  let pathname;
  try {
    pathname = decodeURIComponent(new URL(request.url, `http://${HOST}`).pathname);
  } catch {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }

  if (pathname.includes("\0")) {
    response.writeHead(400, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Bad request");
    return;
  }

  let filePath = path.join(ROOT, pathname);
  if (pathname.endsWith("/")) filePath = path.join(filePath, "index.html");

  const relative = path.relative(ROOT, filePath);
  if (relative.startsWith("..") || path.isAbsolute(relative)) {
    response.writeHead(403, { "Content-Type": "text/plain; charset=utf-8" });
    response.end("Forbidden");
    return;
  }

  let stats;
  try {
    stats = await fs.stat(filePath);
    if (stats.isDirectory()) {
      filePath = path.join(filePath, "index.html");
      stats = await fs.stat(filePath);
    }
  } catch {
    send404(response);
    return;
  }

  const extension = path.extname(filePath).toLowerCase();
  const contentType = MIME.get(extension) ?? "application/octet-stream";

  const headers = {
    "Content-Type": contentType,
    "Content-Length": stats.size,
    "Cache-Control": "no-store",
    "X-Content-Type-Options": "nosniff",
    "Referrer-Policy": "no-referrer",
  };
  if (extension === ".html" || extension === ".htm") {
    headers["Content-Security-Policy"] = CSP;
  }

  response.writeHead(200, headers);

  if (request.method === "HEAD") {
    response.end();
    return;
  }

  const stream = createReadStream(filePath);
  stream.on("error", () => {
    if (!response.headersSent) {
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    }
    response.end("Read error");
  });
  stream.pipe(response);
}

function openBrowser(url) {
  try {
    if (process.platform === "win32") {
      spawn("cmd", ["/c", "start", "", url], {
        detached: true,
        stdio: "ignore",
        windowsHide: true,
      }).unref();
    } else if (process.platform === "darwin") {
      spawn("open", [url], { detached: true, stdio: "ignore" }).unref();
    } else {
      spawn("xdg-open", [url], { detached: true, stdio: "ignore" }).unref();
    }
  } catch (error) {
    console.warn(`No se pudo abrir el navegador automáticamente: ${error.message}`);
  }
}

const server = http.createServer((request, response) => {
  handleRequest(request, response).catch((error) => {
    console.error(error);
    if (!response.headersSent) {
      response.writeHead(500, { "Content-Type": "text/plain; charset=utf-8" });
    }
    response.end("Internal server error");
  });
});

async function listen() {
  for (let attempt = 0; attempt < MAX_PORT_ATTEMPTS; attempt += 1) {
    const port = START_PORT + attempt;
    try {
      await new Promise((resolve, reject) => {
        const onError = (error) => {
          server.off("listening", onListening);
          reject(error);
        };
        const onListening = () => {
          server.off("error", onError);
          resolve();
        };
        server.once("error", onError);
        server.once("listening", onListening);
        server.listen(port, HOST);
      });
      return port;
    } catch (error) {
      if (error.code !== "EADDRINUSE") throw error;
      console.warn(`El puerto ${port} está ocupado; probando ${port + 1}…`);
    }
  }
  throw new Error(`No hay puerto libre entre ${START_PORT} y ${START_PORT + MAX_PORT_ATTEMPTS - 1}`);
}

const port = await listen();
const url = `http://${HOST}:${port}/`;

console.log("");
console.log("  CSS Learning Studio");
console.log("  ─────────────────────────────────────────────");
console.log(`  Servidor local:  ${url}`);
console.log("  Solo accesible desde este equipo (127.0.0.1).");
console.log("  Pulsa Ctrl+C para detener el servidor.");
console.log("");

if (!process.argv.includes("--no-open")) {
  openBrowser(url);
}

function shutdown() {
  console.log("\nDeteniendo el servidor…");
  server.close(() => process.exit(0));
  setTimeout(() => process.exit(0), 1500).unref();
}

process.on("SIGINT", shutdown);
process.on("SIGTERM", shutdown);
