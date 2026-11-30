import { spawn } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const PORT = 9222;
const USER_DATA = path.join(process.cwd(), ".chrome-profile");
const OUT_DIR = path.join(process.cwd(), "public", "screenshots", "phase27");

if (!fs.existsSync(OUT_DIR)) {
  fs.mkdirSync(OUT_DIR, { recursive: true });
}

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
await send("Runtime.enable");

const targets = [
  { name: "home_desktop_hero", url: "/", w: 1440, h: 900, mobile: false, scrollTo: null },
  { name: "home_ch1_problem", url: "/", w: 1440, h: 900, mobile: false, scrollTo: "#problem" },
  { name: "home_ch2_different_way", url: "/", w: 1440, h: 900, mobile: false, scrollTo: "#r3-story" },
  { name: "home_ch3_how_it_works", url: "/", w: 1440, h: 900, mobile: false, scrollTo: "#services" },
  { name: "home_ch4_materials", url: "/", w: 1440, h: 900, mobile: false, scrollTo: "#rates" },
  { name: "home_ch5_circularity", url: "/", w: 1440, h: 900, mobile: false, scrollTo: "#process" },
  { name: "home_ch7_invitation", url: "/", w: 1440, h: 900, mobile: false, scrollTo: "#contact" },
  { name: "home_tablet_768", url: "/", w: 768, h: 1024, mobile: false, scrollTo: null },
  { name: "home_mobile_390", url: "/", w: 390, h: 844, mobile: true, scrollTo: null },
  { name: "home_mobile_320", url: "/", w: 320, h: 640, mobile: true, scrollTo: null },
  { name: "portal_desktop", url: "/portal", w: 1440, h: 900, mobile: false, scrollTo: null },
  { name: "portal_mobile_390", url: "/portal", w: 390, h: 844, mobile: true, scrollTo: null },
  { name: "customer_desktop", url: "/dashboard/user", w: 1440, h: 900, mobile: false, scrollTo: null },
  { name: "customer_mobile_390", url: "/dashboard/user", w: 390, h: 844, mobile: true, scrollTo: null },
  { name: "customer_sell_desktop", url: "/dashboard/user?tab=sell", w: 1440, h: 900, mobile: false, scrollTo: null },
  { name: "customer_pickups_desktop", url: "/dashboard/user?tab=pickups", w: 1440, h: 900, mobile: false, scrollTo: null },
  { name: "vendor_desktop", url: "/dashboard/vendor/b2c", w: 1440, h: 900, mobile: false, scrollTo: null },
  { name: "vendor_mobile_390", url: "/dashboard/vendor/b2c", w: 390, h: 844, mobile: true, scrollTo: null },
  { name: "vendor_fleet_desktop", url: "/dashboard/vendor/b2c?tab=fleet", w: 1440, h: 900, mobile: false, scrollTo: null },
  { name: "vendor_earnings_desktop", url: "/dashboard/vendor/b2c?tab=earnings", w: 1440, h: 900, mobile: false, scrollTo: null },
];

console.log("=== CAPTURING PHASE 2.7 PREMIUM ART DIRECTION SCREENSHOTS ===");

for (const t of targets) {
  console.log(`Capturing ${t.name} (${t.w}x${t.h}) -> ${t.url}`);
  await send("Emulation.setDeviceMetricsOverride", {
    width: t.w,
    height: t.h,
    deviceScaleFactor: 1,
    mobile: t.mobile,
  });

  await send("Page.navigate", { url: `http://localhost:3000${t.url}` });
  await new Promise((r) => setTimeout(r, 1200));

  if (t.scrollTo) {
    await send("Runtime.evaluate", {
      expression: `(() => {
        const el = document.querySelector('${t.scrollTo}');
        if (el) el.scrollIntoView({ behavior: 'instant', block: 'start' });
      })()`,
    });
    await new Promise((r) => setTimeout(r, 600));
  }

  const shot = await send("Page.captureScreenshot", {
    format: "png",
    captureBeyondViewport: false,
  });

  const filePath = path.join(OUT_DIR, `${t.name}.png`);
  fs.writeFileSync(filePath, Buffer.from(shot.data, "base64"));
  console.log(`Saved: ${filePath}`);
}

ws.close();
chrome.kill();
console.log("\nAll Phase 2.7 screenshots successfully captured!");
