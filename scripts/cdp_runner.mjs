import { spawn } from "node:child_process";
import fs from "node:fs";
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

chrome.on("error", (err) => console.error("Chrome spawn error:", err));

// Wait for port 9222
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

console.log("Waiting for Chrome CDP...");
const ver = await waitForChrome();
console.log("Connected to Chrome:", ver.Browser);

// Create new page
const newTab = await fetch(`http://127.0.0.1:${PORT}/json/new?http://localhost:3000/`, { method: "PUT" }).then((r) => r.json());
console.log("Tab opened:", newTab.id);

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
console.log("WS connected");

await send("Page.enable");
await send("DOM.enable");
await send("Network.enable");

// Test responsive widths
const breakpoints = [320, 360, 390, 430, 600, 768, 1024, 1280, 1440, 1920];
const results = [];

for (const w of breakpoints) {
  await send("Emulation.setDeviceMetricsOverride", {
    width: w,
    height: 844,
    deviceScaleFactor: 1,
    mobile: w < 768,
  });
  await send("Page.reload");
  await new Promise((r) => setTimeout(r, 600));

  const evalRes = await send("Runtime.evaluate", {
    expression: `(() => {
      const docW = document.documentElement.scrollWidth;
      const winW = window.innerWidth;
      const overflowing = [];
      const all = document.querySelectorAll('*');
      for (const el of all) {
        const rect = el.getBoundingClientRect();
        if (rect.right > winW + 2) {
          overflowing.push({
            tag: el.tagName,
            class: (el.className && typeof el.className === 'string') ? el.className.slice(0, 40) : '',
            id: el.id || '',
            right: Math.round(rect.right),
            width: Math.round(rect.width)
          });
        }
      }
      return {
        width: winW,
        scrollWidth: docW,
        hasOverflow: docW > winW,
        diff: docW - winW,
        overflowingElementsCount: overflowing.length,
        topOverflowing: overflowing.slice(0, 5)
      };
    })()`,
    returnByValue: true,
  });

  const check = evalRes?.result?.value || evalRes?.value || {};
  console.log(`Width ${w}px -> ScrollWidth: ${check.scrollWidth}px, Overflow: ${check.hasOverflow ? `YES (+${check.diff}px)` : "NO"}`);
  if (check.hasOverflow) {
    console.log("  Top overflowing:", check.topOverflowing);
  }
  results.push(check);
}

ws.close();
chrome.kill();
console.log("Audit complete.");
