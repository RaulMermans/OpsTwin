import { chromium } from "/home/raul-mermans/.npm/_npx/9833c18b2d85bc59/node_modules/playwright/index.mjs";

const PROFILE = "/home/raul-mermans/.cache/ms-playwright/daemon/2595889f272e9c73/ud-ce0-chrome";
const APP = "https://opstwin-dev.atlassian.net/jira/servicedesk/projects/OPS/queues/apps/73670daa-a329-4491-8a96-89bf239b203b/4b3fdf0a-e3f3-4589-a7ce-97b7098982db";
const OUT = "/home/raul-mermans/Desktop/OpsTwin/artifacts/ultimate/capture/probe.png";

const context = await chromium.launchPersistentContext(PROFILE, {
  executablePath: "/home/raul-mermans/.cache/ms-playwright/chromium-1254/chrome-linux64/chrome",
  headless: true,
  viewport: { width: 1440, height: 900 },
});
const page = context.pages()[0] || (await context.newPage());
await page.goto(APP, { waitUntil: "domcontentloaded", timeout: 60000 });
await page.waitForTimeout(8000);
const info = await page.evaluate(() => ({
  title: document.title,
  href: location.href,
  text: (document.body.innerText || "").replace(/\s+/g, " ").slice(0, 500),
  frames: [...document.querySelectorAll("iframe")].map((f) => ({ test: f.getAttribute("data-testid"), w: f.clientWidth, h: f.clientHeight })),
}));
console.log(JSON.stringify(info));
await page.screenshot({ path: OUT, type: "png" });
await context.close();
