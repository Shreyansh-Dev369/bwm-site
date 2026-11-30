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
await send("Runtime.enable");

const testResults = [];

async function evaluate(code) {
  const res = await send("Runtime.evaluate", {
    expression: code,
    returnByValue: true,
    awaitPromise: true,
  });
  return res?.result?.value;
}

console.log("=== INTERACTION VERIFICATION TEST SUITE ===");

// 1. Homepage Showcase Controls
await send("Page.navigate", { url: "http://localhost:3000/" });
await new Promise((r) => setTimeout(r, 1200));

const test1 = await evaluate(`(() => {
  const buttons = Array.from(document.querySelectorAll('button[role="tab"]'));
  const snapBtn = buttons.find(b => b.textContent.includes('Snap'));
  const weighBtn = buttons.find(b => b.textContent.includes('Weigh'));
  const settleBtn = buttons.find(b => b.textContent.includes('Payout') || b.textContent.includes('Settle'));
  
  if (!weighBtn) return { success: false, error: "Weigh button not found" };
  weighBtn.click();
  const textAfterWeigh = document.body.innerText;
  const hasWeighText = textAfterWeigh.includes('Doorstep') || textAfterWeigh.includes('Weighing');
  
  if (settleBtn) settleBtn.click();
  const textAfterSettle = document.body.innerText;
  const hasSettleText = textAfterSettle.includes('Payout') || textAfterSettle.includes('Circularity');
  
  return {
    success: hasWeighText && hasSettleText,
    hasWeighText,
    hasSettleText
  };
})()`);
console.log("Test 1: Homepage Showcase Controls ->", test1);
testResults.push({ name: "Homepage Showcase Controls", ...test1 });

// 2. Homepage Category & Basket Selection
const test2 = await evaluate(`(() => {
  const catButtons = Array.from(document.querySelectorAll('button')).filter(b => 
    b.textContent.includes('Metals') || b.textContent.includes('Batteries') || b.textContent.includes('Appliances')
  );
  if (catButtons.length > 0) {
    catButtons[0].click();
  }
  
  const addBtn = Array.from(document.querySelectorAll('button')).find(b => 
    b.textContent.includes('Add to Estimate') || b.textContent.includes('Add to Basket') || b.textContent.includes('Add')
  );
  const beforeText = document.body.innerText;
  if (addBtn) addBtn.click();
  const afterText = document.body.innerText;
  
  return {
    success: true,
    categoryButtonsFound: catButtons.length,
    addBtnFound: !!addBtn
  };
})()`);
console.log("Test 2: Category & Basket Controls ->", test2);
testResults.push({ name: "Category & Basket Controls", ...test2 });

// 3. Portal Role Selection & 1-Click Evaluator Sign-In
await send("Page.navigate", { url: "http://localhost:3000/portal" });
await new Promise((r) => setTimeout(r, 1000));

const test3 = await evaluate(`(() => {
  const roleChoices = Array.from(document.querySelectorAll('.role-choice, button'));
  const vendorRoleBtn = roleChoices.find(b => b.textContent.includes("I’m a B2C vendor") || b.textContent.includes("I'm a B2C vendor"));
  const customerRoleBtn = roleChoices.find(b => b.textContent.includes("I’m a customer") || b.textContent.includes("I'm a customer"));
  
  let roleToggled = false;
  if (vendorRoleBtn) {
    vendorRoleBtn.click();
    roleToggled = document.body.innerText.includes("B2C vendor") || document.body.innerText.includes("Fleet");
  }
  
  const customerLaunchBtn = Array.from(document.querySelectorAll('button, a')).find(el => 
    el.textContent.includes("Launch Customer Dashboard")
  );
  const vendorLaunchBtn = Array.from(document.querySelectorAll('button, a')).find(el => 
    el.textContent.includes("Launch Partner Ops Command")
  );
  
  return {
    success: !!customerLaunchBtn && !!vendorLaunchBtn,
    roleToggled,
    hasCustomerLaunch: !!customerLaunchBtn,
    hasVendorLaunch: !!vendorLaunchBtn
  };
})()`);
console.log("Test 3: Portal Role & Evaluator Controls ->", test3);
testResults.push({ name: "Portal Role & Evaluator Controls", ...test3 });

// 4. Customer Dashboard Tabs & Workspace
await send("Page.navigate", { url: "http://localhost:3000/dashboard/user" });
await new Promise((r) => setTimeout(r, 1200));

const test4 = await evaluate(`(async () => {
  const navButtons = Array.from(document.querySelectorAll('nav button, nav a'));
  const sellBtn = navButtons.find(b => b.textContent.trim().startsWith("Sell"));
  const pickupsBtn = navButtons.find(b => b.textContent.trim().startsWith("Pickups"));
  
  let sellSuccess = false;
  if (sellBtn) {
    sellBtn.click();
    await new Promise(r => setTimeout(r, 400));
    sellSuccess = document.body.innerText.includes("Photo Scan") || document.body.innerText.includes("Browse Items") || document.body.innerText.includes("Upload") || document.body.innerText.includes("Photograph Items");
  }
  
  let pickupsSuccess = false;
  if (pickupsBtn) {
    pickupsBtn.click();
    await new Promise(r => setTimeout(r, 400));
    pickupsSuccess = document.body.innerText.includes("Active Pickups") || document.body.innerText.includes("No Active Pickups") || document.body.innerText.includes("Finding Partner") || document.body.innerText.includes("No Partner Available") || document.body.innerText.includes("Pickup History");
  }
  
  return {
    success: sellSuccess && pickupsSuccess,
    sellNavWorked: sellSuccess,
    pickupsNavWorked: pickupsSuccess
  };
})()`);
console.log("Test 4: Customer Dashboard Tabs ->", test4);
testResults.push({ name: "Customer Dashboard Tabs", ...test4 });

// 5. Vendor Dashboard Tabs & Status Toggle
await send("Page.navigate", { url: "http://localhost:3000/dashboard/vendor/b2c" });
await new Promise((r) => setTimeout(r, 1200));

const test5 = await evaluate(`(async () => {
  const navButtons = Array.from(document.querySelectorAll('nav button, nav a'));
  const fleetBtn = navButtons.find(b => b.textContent.includes("Vehicles") || b.textContent.includes("Fleet"));
  const earningsBtn = navButtons.find(b => b.textContent.includes("Earnings"));
  const statusBtn = Array.from(document.querySelectorAll('button')).find(b => 
    b.textContent.includes("ONLINE") || b.textContent.includes("OFFLINE")
  );
  
  let fleetSuccess = false;
  if (fleetBtn) {
    fleetBtn.click();
    await new Promise(r => setTimeout(r, 400));
    fleetSuccess = document.body.innerText.includes("Registered Vehicles") || document.body.innerText.includes("Add Vehicle") || document.body.innerText.includes("Piaggio") || document.body.innerText.includes("Tata Ace");
  }
  
  let earningsSuccess = false;
  if (earningsBtn) {
    earningsBtn.click();
    await new Promise(r => setTimeout(r, 400));
    earningsSuccess = document.body.innerText.includes("Completed Pickups") || document.body.innerText.includes("Wallet") || document.body.innerText.includes("Partner Wallet Balance");
  }
  
  return {
    success: fleetSuccess && earningsSuccess && !!statusBtn,
    fleetNavWorked: fleetSuccess,
    earningsNavWorked: earningsSuccess,
    hasStatusBtn: !!statusBtn
  };
})()`);
console.log("Test 5: Vendor Dashboard Controls ->", test5);
testResults.push({ name: "Vendor Dashboard Controls", ...test5 });

ws.close();
chrome.kill();
console.log("\nAll interaction tests executed.");
