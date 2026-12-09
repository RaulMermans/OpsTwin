/**
 * Hosted OpsTwin for Jira capture. Development install on the owner OPS site.
 * Records a real manual → 80×8 → intelligence → investment → decision path.
 */
import { chromium } from "/home/raul-mermans/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";
import { mkdir, writeFile } from "node:fs/promises";
import path from "node:path";

const ROOT = "/home/raul-mermans/Desktop/OpsTwin";
const OUT = path.join(ROOT, "artifacts/ultimate/capture");
const PROFILE = "/home/raul-mermans/.cache/ms-playwright/daemon/2595889f272e9c73/ud-ce0-chrome";
const APP = "https://opstwin-dev.atlassian.net/jira/servicedesk/projects/OPS/queues/apps/73670daa-a329-4491-8a96-89bf239b203b/4b3fdf0a-e3f3-4589-a7ce-97b7098982db";

const log = [];
const note = (step, extra = {}) => {
  const row = { t: Date.now(), step, ...extra };
  log.push(row);
  console.log(step, extra.error || "");
};

await mkdir(OUT, { recursive: true });

const context = await chromium.launchPersistentContext(PROFILE, {
  executablePath: "/home/raul-mermans/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome",
  headless: true,
  viewport: { width: 1920, height: 1080 },
  recordVideo: { dir: OUT, size: { width: 1920, height: 1080 } },
  args: ["--disable-dev-shm-usage"],
});

const page = context.pages()[0] || (await context.newPage());
page.setDefaultTimeout(20000);

async function maskAccount() {
  await page.evaluate(() => {
    const paint = () => {
      for (const el of document.querySelectorAll("button, a, span")) {
        const label = `${el.getAttribute("aria-label") || ""} ${el.textContent || ""}`;
        if (label.includes("@") || /\bRM\b/.test(label)) el.style.filter = "blur(14px)";
      }
    };
    if (!window.__mask) {
      window.__mask = new MutationObserver(paint);
      window.__mask.observe(document.documentElement, { subtree: true, childList: true, characterData: true });
    }
    paint();
  }).catch(() => {});
}

async function armCursor() {
  await page.evaluate(() => {
    if (document.getElementById("demo-cursor")) return;
    const cursor = document.createElement("div");
    cursor.id = "demo-cursor";
    cursor.style.cssText = "position:fixed;z-index:2147483647;width:28px;height:28px;pointer-events:none;left:80px;top:80px";
    cursor.innerHTML = `<svg width="28" height="28" viewBox="0 0 28 28"><path d="M4 2 L4 22 L10 16 L16 26 L20 24 L14 14 L22 14 Z" fill="#111" stroke="#fff" stroke-width="1.6"/></svg>`;
    document.body.append(cursor);
    window.__cursor = { x: 80, y: 80 };
  });
}

async function glide(x, y) {
  const start = await page.evaluate(() => window.__cursor || { x: 80, y: 80 });
  const steps = 12;
  for (let i = 1; i <= steps; i += 1) {
    const t = i / steps;
    const e = t < 0.5 ? 2 * t * t : 1 - ((-2 * t + 2) ** 2) / 2;
    const cx = start.x + (x - start.x) * e;
    const cy = start.y + (y - start.y) * e;
    await page.mouse.move(cx, cy);
    await page.evaluate(({ cx, cy }) => {
      const c = document.getElementById("demo-cursor");
      if (c) {
        c.style.left = `${cx}px`;
        c.style.top = `${cy}px`;
      }
      window.__cursor = { x: cx, y: cy };
    }, { cx, cy });
  }
}

const frame = page.frameLocator('[data-testid="hosted-resources-iframe"]');

async function point(locator) {
  const target = locator.first();
  await target.waitFor({ state: "visible", timeout: 20000 });
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  if (!box) throw new Error("missing box");
  const x = box.x + Math.min(Math.max(box.width * 0.35, 12), 180);
  const y = box.y + Math.min(Math.max(box.height * 0.45, 12), 36);
  await glide(x, y);
  await page.mouse.click(x, y);
  await page.waitForTimeout(350);
}

async function typeInto(locator, value) {
  const target = locator.first();
  await target.scrollIntoViewIfNeeded();
  const box = await target.boundingBox();
  const x = box.x + Math.min(36, box.width / 2);
  const y = box.y + box.height / 2;
  await glide(x, y);
  await page.mouse.click(x, y, { clickCount: 3 });
  await page.keyboard.press("Control+A");
  await page.keyboard.type(String(value), { delay: 35 });
  await page.waitForTimeout(120);
}

async function hold(ms) {
  await page.waitForTimeout(ms);
  await maskAccount();
}

try {
  note("open");
  await page.goto(APP, { waitUntil: "domcontentloaded", timeout: 60000 });
  await frame.getByRole("heading", { name: "What do you want to decide?" }).waitFor({ timeout: 60000 });
  await frame.getByText("Checking your access").waitFor({ state: "hidden", timeout: 20000 }).catch(() => {});
  await armCursor();
  await maskAccount();
  await hold(1800);
  note("question");

  await point(frame.getByText("Evaluate an AI investment"));
  await hold(1200);
  note("objective");

  for (const label of ["Connect your Jira project", "Upload operational data", "Explore a synthetic demonstration", "Build your operation manually"]) {
    await point(frame.getByText(label, { exact: true }));
    await hold(1100);
    note(`source:${label}`);
  }

  const formHeading = frame.getByRole("heading", { name: "Describe your operation" });
  if (!(await formHeading.count())) await point(frame.getByRole("button", { name: "Continue" }));
  await formHeading.waitFor({ timeout: 20000 });
  await hold(800);
  const fields = [
    ["How many requests do you receive during this period?", "800"],
    ["Over how many days is that volume counted?", "30"],
    ["Operating hours per day", "8"],
    ["Available staff on intake", "1"],
    ["Average handling time at intake (minutes)", "12"],
    ["What percentage of requests needs specialist support?", "90"],
    ["Available staff on specialist resolution", "1"],
    ["Average handling time at resolution (minutes)", "40"],
    ["Service target (minutes)", "240"],
  ];
  for (const [label, value] of fields) await typeInto(frame.getByLabel(label), value);
  await hold(900);
  note("form");

  await point(frame.getByRole("button", { name: /Construct model|Reconstruct model/ }));
  const built = Date.now();
  while (Date.now() - built < 90000) {
    if (await frame.getByText("Model constructed").count()) break;
    await page.waitForTimeout(500);
  }
  if (!(await frame.getByText("Model constructed").count())) throw new Error("model did not construct");
  await hold(1600);
  note("constructed");

  await point(frame.getByRole("button", { name: "Advanced" }));
  await hold(900);
  await point(frame.getByRole("button", { name: "Guided" }));
  await hold(700);
  note("modes");

  const toLab = frame.getByRole("button", { name: "Continue to Transformation Lab" });
  if (await toLab.count()) await point(toLab);
  else await point(frame.getByRole("button", { name: "Transformation Lab" }));
  await frame.getByRole("heading", { name: /Before you run|Transformation/ }).waitFor({ timeout: 20000 }).catch(() => {});
  await hold(1500);
  note("lab");

  await point(frame.getByRole("button", { name: "Advanced" }));
  const settings = frame.getByText("Execution settings and sensitivity");
  if (await settings.count()) await point(settings);
  await point(frame.getByRole("button", { name: /80×8|research demonstration/ }));
  await hold(800);
  note("preset");

  await point(frame.getByRole("button", { name: "Run experiment" }));
  note("running");
  const ran = Date.now();
  while (Date.now() - ran < 240000) {
    if (await frame.getByRole("heading", { name: "What changed, and how sure is it?" }).count()) break;
    await page.waitForTimeout(700);
  }
  if (!(await frame.getByRole("heading", { name: "What changed, and how sure is it?" }).count())) throw new Error("experiment did not finish");
  await hold(2200);
  const finding = await frame.locator("text=/mean cycle time/i").first().innerText().catch(() => "");
  note("intelligence", { finding: finding.slice(0, 240) });
  const certain = frame.getByText("How certain is each difference?");
  if (await certain.count()) {
    await certain.first().scrollIntoViewIfNeeded();
    await hold(1800);
  }
  const explains = frame.getByText("What explains the result");
  if (await explains.count()) {
    await explains.first().scrollIntoViewIfNeeded();
    await hold(1600);
  }

  await point(frame.getByRole("button", { name: /^Investment$/ }));
  await hold(1400);
  const recalc = frame.getByRole("button", { name: /Recalculate investment|Evaluate investment/ });
  if (await recalc.count()) await point(recalc);
  await hold(1600);
  const withheld = frame.getByText(/ROI and payback are withheld|Withheld/);
  if (await withheld.count()) {
    await withheld.first().scrollIntoViewIfNeeded();
    await hold(1600);
  }
  note("investment");

  await point(frame.getByRole("button", { name: /^Decision$/ }));
  await hold(900);
  await point(frame.getByText("Run a bounded pilot", { exact: true }));
  const rationale = frame.getByPlaceholder("Why this option, and what would make you revisit it?");
  await typeInto(rationale, "Staffing shows a supported cycle-time change. AI triage is inconclusive. Fixed-workload ROI is withheld, so this is a bounded capacity pilot, not an approved investment.");
  await hold(1200);
  note("decision");

  const downloadPromise = page.waitForEvent("download", { timeout: 15000 }).catch(() => null);
  await point(frame.getByRole("button", { name: "Download analysis (JSON)" }));
  const download = await downloadPromise;
  if (download) await download.saveAs(path.join(OUT, "analysis.json"));
  await hold(1200);
  note("export", { saved: Boolean(download) });
} catch (error) {
  note("failed", { error: String(error).slice(0, 500) });
}

const video = page.video();
await context.close();
if (video) {
  const saved = await video.path();
  note("video", { path: saved });
}
await writeFile(path.join(OUT, "status.json"), JSON.stringify(log, null, 2));
console.log("DONE");
