import { spawn } from "node:child_process";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9222;
const USER_DATA = path.join(process.cwd(), ".chrome-profile");

const chrome = spawn(CHROME_PATH, [
  "--headless=new",
  "--disable-gpu",
  `--remote-debugging-port=${PORT}`,
  `--user-data-dir=${USER_DATA}`,
  "--no-first-run",
  "--no-default-browser-check",
  "about:blank",
]);

async function waitForChrome(maxAttempts = 20) {
  for (let i = 0; i < maxAttempts; i++) {
    try {
      const res = await fetch(`http://127.0.0.1:${PORT}/json/version`);
      if (res.ok) return await res.json();
    } catch {
      await new Promise((r) => setTimeout(r, 250));
    }
  }
  throw new Error("Could not connect to Chrome CDP");
}

await waitForChrome();
const newTab = await fetch(`http://127.0.0.1:${PORT}/json/new?http://localhost:3000/`, { method: "PUT" }).then((r) => r.json());

const ws = new WebSocket(newTab.webSocketDebuggerUrl);
let msgId = 1;
const pending = new Map();

ws.onmessage = (e) => {
  const data = JSON.parse(e.data);
  if (data.id && pending.has(data.id)) {
    pending.get(data.id)(data);
    pending.delete(data.id);
  }
};

function send(method, params = {}) {
  return new Promise((resolve, reject) => {
    const id = msgId++;
    pending.set(id, (res) => {
      if (res.error) reject(new Error(res.error.message));
      else resolve(res.result);
    });
    ws.send(JSON.stringify({ id, method, params }));
  });
}

await new Promise((resolve) => (ws.onopen = resolve));
await send("Page.enable");
await send("DOM.enable");

const routes = [
  "/",
  "/portal",
  "/dashboard/user",
  "/dashboard/user?tab=sell",
  "/dashboard/user?tab=pickups",
  "/dashboard/vendor/b2c",
  "/dashboard/vendor/b2c?tab=fleet",
  "/dashboard/vendor/b2c?tab=earnings",
];

const breakpoints = [320, 360, 390, 430, 600, 768, 1024, 1280, 1440, 1920];

console.log("=== COMPREHENSIVE ROUTE & BREAKPOINT OVERFLOW AUDIT ===");

for (const route of routes) {
  console.log(`\nTesting Route: ${route}`);
  await send("Page.navigate", { url: `http://localhost:3000${route}` });
  await new Promise((r) => setTimeout(r, 600));

  for (const w of breakpoints) {
    await send("Emulation.setDeviceMetricsOverride", {
      width: w,
      height: 844,
      deviceScaleFactor: 1,
      mobile: w < 768,
    });
    await new Promise((r) => setTimeout(r, 300));

    const evalRes = await send("Runtime.evaluate", {
      expression: `(() => {
        const docW = document.documentElement.scrollWidth;
        const winW = window.innerWidth;
        return {
          winW,
          docW,
          overflow: docW > winW + 2,
          diff: docW - winW
        };
      })()`,
      returnByValue: true,
    });

    const val = evalRes?.result?.value;
    if (val?.overflow) {
      console.log(`  [OVERFLOW] ${w}px -> ScrollWidth: ${val.docW}px (Diff: +${val.diff}px)`);
    } else {
      console.log(`  [PASS] ${w}px -> ScrollWidth: ${val?.docW}px`);
    }
  }
}

ws.close();
chrome.kill();
