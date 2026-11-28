import { spawn } from "node:child_process";
import fs from "node:fs";

const CHROME = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9225;
const profile = "C:\\Users\\52777\\AppData\\Local\\Temp\\opencode\\chrome-p8cdp";
fs.rmSync(profile, { recursive: true, force: true });

const proc = spawn(CHROME, [
  "--headless=new",
  "--disable-gpu",
  "--no-sandbox",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${profile}`,
  "--no-first-run",
  "--no-default-browser-check",
  "http://127.0.0.1:4174/_phase8-verify.html",
], { stdio: "ignore" });

async function sleep(ms) {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function targets() {
  for (let i = 0; i < 100; i += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${PORT}/json`);
      const list = await response.json();
      const page = list.find((item) => item.type === "page" && item.url.includes("_phase8"));
      if (page) return page;
    } catch {}
    await sleep(200);
  }
  throw new Error("No page target");
}

const page = await targets();
const ws = new WebSocket(page.webSocketDebuggerUrl);
let nextId = 0;
const pending = new Map();
ws.onmessage = (event) => {
  const message = JSON.parse(event.data);
  if (message.id && pending.has(message.id)) {
    const { resolve, reject } = pending.get(message.id);
    pending.delete(message.id);
    if (message.error) reject(new Error(JSON.stringify(message.error)));
    else resolve(message.result);
  }
};
await new Promise((resolve, reject) => {
  ws.onopen = resolve;
  ws.onerror = reject;
});

function send(method, params = {}) {
  const id = ++nextId;
  return new Promise((resolve, reject) => {
    pending.set(id, { resolve, reject });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

await send("Runtime.enable");
let value = null;
for (let i = 0; i < 300; i += 1) {
  const result = await send("Runtime.evaluate", {
    expression: "window.__phase8 || {done:false,pending:true}",
    returnByValue: true,
  });
  value = result.result?.value ?? null;
  if (value?.done) break;
  await sleep(500);
}
fs.writeFileSync(
  "C:\\Users\\52777\\AppData\\Local\\Temp\\opencode\\phase8-results.json",
  JSON.stringify(value, null, 2)
);
console.log(JSON.stringify(value, null, 2).slice(0, 8000));
ws.close();
proc.kill();
