import { spawn } from "child_process";
import fs from "fs";
import http from "http";
import path from "path";

const CHROME_PATH = "C:\\Program Files\\Google\\Chrome\\Application\\chrome.exe";
const CDP_PORT = 9224;
const APP_PORT = 3008;
const SCRATCH_DIR =
  "C:\\Users\\LENOVO\\.gemini\\antigravity\\brain\\18b72a91-1cc2-4836-bc47-ac038a2802f9\\scratch";

function sleep(ms) {
  return new Promise((r) => setTimeout(r, ms));
}

function fetchHttp(url) {
  return new Promise((resolve) => {
    const req = http.get(url, (res) => {
      const chunks = [];
      res.on("data", (c) => chunks.push(c));
      res.on("end", () => {
        resolve({
          statusCode: res.statusCode,
          headers: res.headers,
          body: Buffer.concat(chunks),
        });
      });
    });
    req.on("error", () => resolve(null));
    req.setTimeout(4000, () => {
      req.abort();
      resolve(null);
    });
  });
}

async function waitForServer(url, maxWaitMs = 20000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const res = await fetchHttp(url);
    if (res && res.statusCode === 200) return true;
    await sleep(400);
  }
  return false;
}

async function main() {
  fs.mkdirSync(SCRATCH_DIR, { recursive: true });
  console.log("--- Starting Next.js Production Server for Final Audit Verification ---");
  const serverProc = spawn(
    "cmd.exe",
    ["/c", "pnpm", "exec", "next", "start", "-p", String(APP_PORT)],
    {
      cwd: process.cwd(),
      stdio: ["ignore", "pipe", "pipe"],
    }
  );

  serverProc.stdout.on("data", (d) =>
    console.log(`[Next.js stdout]: ${d.toString().trim()}`)
  );
  serverProc.stderr.on("data", (d) =>
    console.error(`[Next.js stderr]: ${d.toString().trim()}`)
  );

  const serverReady = await waitForServer(`http://localhost:${APP_PORT}/`);
  if (!serverReady) {
    console.error("Failed to start Next.js server on port", APP_PORT);
    serverProc.kill();
    process.exit(1);
  }
  console.log("Server is running on port", APP_PORT);

  // 1. Check Public Assets, Metadata Endpoints, and Preserved App Routes
  console.log("\n--- Checking Asset Endpoints & Preserved App Routes ---");
  const assets = [
    { ep: "/favicon.ico", saveAs: null },
    { ep: "/icon.svg", saveAs: null },
    { ep: "/apple-icon", saveAs: "apple-icon.png" },
    { ep: "/opengraph-image", saveAs: "opengraph-image.png" },
    { ep: "/twitter-image", saveAs: null },
  ];
  for (const { ep, saveAs } of assets) {
    const res = await fetchHttp(`http://localhost:${APP_PORT}${ep}`);
    console.log(`Asset ${ep} -> status: ${res?.statusCode}, type: ${res?.headers["content-type"]}, bytes: ${res?.body.length}`);
    if (res?.statusCode !== 200 || !res.body.length) {
      serverProc.kill();
      throw new Error(`Asset ${ep} failed!`);
    }
    if (saveAs) {
      fs.writeFileSync(path.join(SCRATCH_DIR, saveAs), res.body);
    }
  }

  const preservedRoutes = [
    "/portal",
    "/admin",
    "/dashboard/user",
    "/dashboard/vendor/b2c",
    "/dashboard/vendor/b2b",
  ];
  for (const route of preservedRoutes) {
    const res = await fetchHttp(`http://localhost:${APP_PORT}${route}`);
    console.log(`Preserved route ${route} -> status: ${res?.statusCode}`);
    if (res?.statusCode !== 200) {
      serverProc.kill();
      throw new Error(`Preserved route ${route} returned ${res?.statusCode}!`);
    }
  }

  // 2. Launch headless Chrome with CDP
  console.log("\n--- Launching Headless Chrome via CDP ---");
  const chromeProc = spawn(CHROME_PATH, [
    "--headless=new",
    `--remote-debugging-port=${CDP_PORT}`,
    "--no-first-run",
    "--no-default-browser-check",
    "--disable-gpu",
    "--window-size=1440,900",
    "about:blank",
  ]);

  await sleep(1500);

  const targetsRes = await fetch(`http://127.0.0.1:${CDP_PORT}/json/list`);
  const targets = await targetsRes.json();
  const pageTarget = targets.find((t) => t.type === "page") || targets[0];
  if (!pageTarget?.webSocketDebuggerUrl) {
    throw new Error("Could not find WebSocket debugger URL from Chrome CDP");
  }

  const ws = new globalThis.WebSocket(pageTarget.webSocketDebuggerUrl);
  await new Promise((res, rej) => {
    ws.onopen = res;
    ws.onerror = rej;
  });

  let msgId = 1;
  const pendingRequests = new Map();
  const consoleMessages = [];
  const failedNetwork = [];

  ws.onmessage = (event) => {
    const msg = JSON.parse(event.data);
    if (msg.method === "Runtime.consoleAPICalled") {
      consoleMessages.push(msg.params);
    }
    if (msg.method === "Network.responseReceived" && msg.params.response.status >= 400) {
      failedNetwork.push({
        url: msg.params.response.url,
        status: msg.params.response.status,
      });
    }
    if (msg.id && pendingRequests.has(msg.id)) {
      pendingRequests.get(msg.id)(msg);
      pendingRequests.delete(msg.id);
    }
  };

  function sendCommand(method, params = {}) {
    return new Promise((resolve) => {
      const id = msgId++;
      pendingRequests.set(id, resolve);
      ws.send(JSON.stringify({ id, method, params }));
    });
  }

  async function evaluate(expression) {
    const res = await sendCommand("Runtime.evaluate", {
      expression,
      returnByValue: true,
      awaitPromise: true,
    });
    return res.result?.result?.value;
  }

  async function captureScreenshot(filename, fullPage = false) {
    const result = await sendCommand("Page.captureScreenshot", {
      format: "png",
      captureBeyondViewport: fullPage,
    });
    if (result?.result?.data) {
      fs.writeFileSync(
        path.join(SCRATCH_DIR, filename),
        Buffer.from(result.result.data, "base64")
      );
      console.log(`Captured screenshot: ${filename}`);
    }
  }

  await sendCommand("Runtime.enable");
  await sendCommand("Page.enable");
  await sendCommand("Network.enable");
  await sendCommand("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });

  console.log("Navigating to http://localhost:" + APP_PORT + "/");
  await sendCommand("Page.navigate", { url: `http://localhost:${APP_PORT}/` });
  await sleep(2500);

  // 3. Validate Document Metadata & Absence of Fabricated Domain
  console.log("\n--- Validating Document Metadata (No Fabricated Domain) ---");
  const headInfo = await evaluate(`(() => ({
    title: document.title,
    description: document.querySelector("meta[name='description']")?.content || null,
    canonical: document.querySelector("link[rel='canonical']")?.href || null,
    ogUrl: document.querySelector("meta[property='og:url']")?.content || null,
    ogTitle: document.querySelector("meta[property='og:title']")?.content || null,
    ogDesc: document.querySelector("meta[property='og:description']")?.content || null,
    twitterImage: document.querySelector("meta[name='twitter:image']")?.content || null,
    appleIcon: document.querySelector("link[rel='apple-touch-icon']")?.getAttribute("href") || null,
    icons: Array.from(document.querySelectorAll("link[rel='icon']")).map(l => l.getAttribute("href")),
    skipLink: document.querySelector("a[href='#main-content']")?.innerText || null,
    hasRcubeEcoAnywhere: document.documentElement.innerHTML.includes("rcube.eco"),
  }))()`);
  console.log(headInfo);

  if (
    !headInfo.title.includes("R CUBE") ||
    !headInfo.description.includes("One connected material collection and recovery ecosystem") ||
    headInfo.canonical !== null ||
    headInfo.ogUrl !== null ||
    headInfo.hasRcubeEcoAnywhere
  ) {
    throw new Error("Domain / Metadata validation failed: " + JSON.stringify(headInfo));
  }
  if (!headInfo.appleIcon || !headInfo.appleIcon.startsWith("/apple-icon")) {
    throw new Error("Apple touch icon href mismatch: " + headInfo.appleIcon);
  }

  // 4. Multi-Viewport Responsive, Image & Overflow Audit
  console.log("\n--- Checking Multi-Viewport Layout, Fonts & Images ---");
  const viewports = [
    { name: "desktop_1440", width: 1440, height: 900, mobile: false },
    { name: "laptop_1280", width: 1280, height: 800, mobile: false },
    { name: "tablet_768", width: 768, height: 1024, mobile: false },
    { name: "mobile_390", width: 390, height: 844, mobile: true },
    { name: "small_320", width: 320, height: 568, mobile: true },
  ];

  for (const vp of viewports) {
    await sendCommand("Emulation.setDeviceMetricsOverride", {
      width: vp.width,
      height: vp.height,
      deviceScaleFactor: vp.mobile ? 2 : 1,
      mobile: vp.mobile,
    });
    await sleep(500);

    // Scroll once to ensure lazy-loaded / revealed sections trigger & images decode
    await evaluate(`window.scrollTo(0, document.body.scrollHeight * 0.45)`);
    await sleep(250);
    await evaluate(`window.scrollTo(0, 0)`);
    await sleep(300);

    const layoutCheck = await evaluate(`(() => {
      const docW = document.documentElement.scrollWidth;
      const winW = window.innerWidth;
      const imgs = Array.from(document.querySelectorAll("img"));
      const brokenImgs = imgs.filter(img => !img.complete || img.naturalWidth === 0).map(i => i.src);
      const fontsLoaded = Array.from(document.fonts).map(f => f.family + ":" + f.status);
      return {
        winW,
        docW,
        overflow: docW > winW,
        imgCount: imgs.length,
        brokenImgs,
        fontsCount: fontsLoaded.length,
      };
    })()`);
    console.log(`Viewport ${vp.name}:`, layoutCheck);

    if (layoutCheck.overflow || layoutCheck.brokenImgs.length > 0) {
      throw new Error(`Layout/Image defect at ${vp.name}: ${JSON.stringify(layoutCheck)}`);
    }

    await captureScreenshot(`home_${vp.name}_top.png`, false);
  }

  // Capture mid-section & bottom screenshots at desktop 1440 and mobile 390
  await sendCommand("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await evaluate(`document.querySelector("#anatomy").scrollIntoView()`);
  await sleep(500);
  await captureScreenshot("home_1440_anatomy.png", false);

  await evaluate(`document.querySelector("#materials").scrollIntoView()`);
  await sleep(500);
  await captureScreenshot("home_1440_materials.png", false);

  await evaluate(`document.querySelector("#approach").scrollIntoView()`);
  await sleep(500);
  await captureScreenshot("home_1440_approach.png", false);

  await evaluate(`document.querySelector("#journey").scrollIntoView()`);
  await sleep(500);
  await captureScreenshot("home_1440_journey.png", false);

  await evaluate(`document.querySelector("#contact").scrollIntoView()`);
  await sleep(500);
  await captureScreenshot("home_1440_contact.png", false);

  // Also test 320px anatomy pin visibility screenshot
  await sendCommand("Emulation.setDeviceMetricsOverride", {
    width: 320,
    height: 568,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await evaluate(`document.querySelector("#anatomy").scrollIntoView()`);
  await sleep(400);
  await captureScreenshot("home_320_anatomy.png", false);

  // Reset back to desktop 1440 for interaction checks
  await sendCommand("Emulation.setDeviceMetricsOverride", {
    width: 1440,
    height: 900,
    deviceScaleFactor: 1,
    mobile: false,
  });
  await evaluate(`window.scrollTo(0, 0)`);
  await sleep(400);

  // 5. Specimen Collage Native Button Interaction Check
  console.log("\n--- Testing Specimen Collage Toggle (Native Button) ---");
  const specimenBefore = await evaluate('document.querySelector("#top .rcube-note")?.innerText');
  await evaluate(`document.querySelector("button[aria-label*='logic board']")?.click()`);
  await sleep(500);
  const specimenAfter = await evaluate('document.querySelector("#top .rcube-note")?.innerText');
  console.log("Before:", specimenBefore);
  console.log("After:", specimenAfter);
  if (specimenBefore === specimenAfter) {
    throw new Error("Specimen button click did not toggle collage mode!");
  }

  // 6. Material Anatomy WAI-ARIA Accordion & Arrow Key Check
  console.log("\n--- Testing Material Anatomy Accordion & Arrow Key Nav ---");
  const anatInitial = await evaluate(
    'document.querySelector("#anatomy button[aria-expanded=\'true\']")?.id'
  );
  await evaluate(`(() => {
    const firstTrigger = document.querySelector("#anatomy button[id^='anatomy-trigger-']");
    firstTrigger.focus();
    firstTrigger.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowDown', bubbles: true }));
  })()`);
  await sleep(300);
  const anatAfterArrow = await evaluate(
    'document.querySelector("#anatomy button[aria-expanded=\'true\']")?.id'
  );
  console.log("Accordion before:", anatInitial, "after ArrowDown:", anatAfterArrow);
  if (anatInitial === anatAfterArrow || !anatAfterArrow?.includes("conductors")) {
    throw new Error("Anatomy accordion ArrowDown navigation failed!");
  }

  // 7. Materials Archive Category Switching
  console.log("\n--- Testing Material Archive Category Tabs ---");
  await evaluate(`(() => {
    const tabs = document.querySelectorAll("#materials [role='tab']");
    tabs[tabs.length - 1].click();
  })()`);
  await sleep(400);
  const matBattery = await evaluate('document.querySelector("#rcube-material-panel h3")?.innerText');
  console.log("Last category selected:", matBattery);
  if (!matBattery?.includes("Batteries")) {
    throw new Error("Material category selection failed!");
  }

  // 8. Approach Audience Tabs & Arrow Keys
  console.log("\n--- Testing Approach Audience Tabs ---");
  await evaluate(`(() => {
    const first = document.querySelector("#approach [role='tab']");
    first.focus();
    first.dispatchEvent(new KeyboardEvent('keydown', { key: 'ArrowRight', bubbles: true }));
  })()`);
  await sleep(300);
  const audience2 = await evaluate('document.querySelector("#rcube-approach-panel h3")?.innerText');
  console.log("Approach panel after ArrowRight:", audience2);
  if (!audience2?.includes("Replaced monitors")) {
    throw new Error("Approach tab arrow key navigation failed: " + audience2);
  }
  await evaluate(`document.querySelector("#approach .rcube-plate")?.scrollIntoView({ block: 'center' })`);
  await sleep(300);
  await captureScreenshot("home_1440_approach_tabs.png", false);

  // 9. On-Demand Concept Blueprint Scale Toggle & Step Jump
  console.log("\n--- Testing On-Demand Pickup Concept Scale & Steps ---");
  await evaluate(`(() => {
    const btns = Array.from(document.querySelectorAll("#journey button"));
    const bulkBtn = btns.find(b => b.innerText.includes("Bulk / Business Lot"));
    bulkBtn?.click();
  })()`);
  await sleep(300);
  const conceptLabel = await evaluate('document.querySelector("#journey svg > text:last-of-type")?.textContent');
  console.log("On-demand concept scale label:", conceptLabel);
  if (!conceptLabel?.includes("BUSINESS / BULK LOT")) {
    throw new Error("On-Demand scale toggle failed: " + conceptLabel);
  }
  await evaluate(`document.querySelector("#journey button[aria-label*='step 05']")?.click()`);
  await sleep(300);
  const stageBadge = await evaluate('document.querySelector("#journey .rcube-mono.text-xs")?.innerText');
  console.log("Step 05 badge:", stageBadge);
  if (!stageBadge?.includes("STEP 05 / 05")) {
    throw new Error("Journey step jump failed: " + stageBadge);
  }
  await evaluate(`document.querySelector("#journey")?.scrollIntoView()`);
  await sleep(300);
  await captureScreenshot("home_1440_journey_bulk.png", false);

  // 10. Unified Enquiry Brief Generator (B2B Scale + Quantity Field)
  console.log("\n--- Testing Unified Enquiry Brief Generator ---");
  await evaluate(`(() => {
    function setVal(el, val) {
      const proto = el.tagName === "TEXTAREA"
        ? window.HTMLTextAreaElement.prototype
        : window.HTMLInputElement.prototype;
      Object.getOwnPropertyDescriptor(proto, "value").set.call(el, val);
      el.dispatchEvent(new Event("input", { bubbles: true }));
    }
    const entBtn = Array.from(document.querySelectorAll("#contact fieldset button"))
      .find(b => b.innerText.includes("Bulk or Enterprise Requirement"));
    entBtn?.click();
    setVal(document.querySelector("#rcube-name"), "Studio Test Unit");
    setVal(document.querySelector("#rcube-contact"), "test-desk@example.invalid");
    setVal(document.querySelector("#rcube-location"), "Sector 14");
    setVal(document.querySelector("#rcube-quantity"), "~40 kg cartons and 2 workstations");
    setVal(document.querySelector("#rcube-notes"), "Periodic quarterly office hardware clearance");
    document.querySelector("#contact form button[type='submit']").click();
  })()`);
  await sleep(500);
  const generatedBrief = await evaluate('document.querySelector("#contact pre")?.innerText');
  console.log("Generated Brief:\n", generatedBrief);
  if (
    !generatedBrief?.includes("Bulk or Enterprise Requirement") ||
    !generatedBrief?.includes("~40 kg cartons and 2 workstations") ||
    !generatedBrief?.includes("Local browser brief")
  ) {
    throw new Error("Enquiry brief generation failed: " + generatedBrief);
  }

  // 11. Mobile Drawer Accessibility & Escape Key (390px)
  console.log("\n--- Testing Mobile Navigation Drawer (390x844) ---");
  await sendCommand("Emulation.setDeviceMetricsOverride", {
    width: 390,
    height: 844,
    deviceScaleFactor: 2,
    mobile: true,
  });
  await sleep(300);
  await evaluate('document.querySelector("button[aria-controls=\'rcube-mobile-drawer\']")?.click()');
  await sleep(350);
  await captureScreenshot("home_390_drawer.png", false);
  const drawerCheck = await evaluate(`(() => ({
    role: document.querySelector("#rcube-mobile-drawer")?.getAttribute("role"),
    ariaModal: document.querySelector("#rcube-mobile-drawer")?.getAttribute("aria-modal"),
    bodyOverflow: document.body.style.overflow,
  }))()`);
  console.log("Drawer open state:", drawerCheck);
  await evaluate(`window.dispatchEvent(new KeyboardEvent('keydown', { key: 'Escape', bubbles: true }))`);
  await sleep(300);
  const drawerClosed = await evaluate('!document.querySelector("#rcube-mobile-drawer") && document.body.style.overflow === ""');
  console.log("Drawer cleanly closed on Escape:", drawerClosed);
  if (!drawerClosed || drawerCheck.role !== "dialog" || drawerCheck.ariaModal !== "true") {
    throw new Error("Mobile drawer accessibility check failed!");
  }

  // 12. Reduced Motion Check
  console.log("\n--- Testing Reduced-Motion Preference ---");
  await sendCommand("Emulation.setEmulatedMedia", {
    features: [{ name: "prefers-reduced-motion", value: "reduce" }],
  });
  await sendCommand("Page.reload", { ignoreCache: true });
  await sleep(1200);
  const rmCheck = await evaluate(`(() => {
    const cards = Array.from(document.querySelectorAll(".rcube-reveal-item"));
    const hidden = cards.filter(c => c.getAttribute("data-revealed") !== "true");
    return { totalRevealCards: cards.length, hiddenCount: hidden.length };
  })()`);
  console.log("Reduced-motion reveal cards check:", rmCheck);
  if (rmCheck.hiddenCount > 0) {
    throw new Error("Some cards remained unrevealed under prefers-reduced-motion!");
  }

  console.log("\n--- Console & Failed Network Check ---");
  const severeErrors = consoleMessages.filter((m) => m.type === "error");
  console.log("Console errors:", severeErrors.length, "Failed network (>=400):", failedNetwork.length);
  if (severeErrors.length > 0 || failedNetwork.length > 0) {
    console.error("Errors:", { severeErrors, failedNetwork });
    throw new Error("Browser errors or failed network requests detected!");
  }

  console.log("\n==================================================");
  console.log(" ALL FINAL AUDIT REGRESSION CHECKS PASSED! ");
  console.log("==================================================");

  ws.close();
  chromeProc.kill();
  serverProc.kill();
  process.exit(0);
}

main().catch((err) => {
  console.error("Test failed with error:", err);
  process.exit(1);
});
