import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3099";
const OUT_DIR =
  process.env.E2E_OUT_DIR ||
  path.join(process.cwd(), "e2e-artifacts");

fs.mkdirSync(OUT_DIR, { recursive: true });

async function run() {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    slowMo: 420,
  });

  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    deviceScaleFactor: 2,
    recordVideo: {
      dir: OUT_DIR,
      size: { width: 390, height: 844 },
    },
  });

  const page = await context.newPage();
  const consoleErrors = [];
  page.on("pageerror", (err) => consoleErrors.push(err.message));

  // 1. Open "/" while signed out -> must redirect to /login
  await page.goto(BASE_URL + "/", { waitUntil: "networkidle" });
  await page.waitForURL("**/login", { timeout: 10_000 });
  await page.screenshot({ path: path.join(OUT_DIR, "01-login.png") });
  console.log("01 OK: / redirected to /login");

  // 2. Fill name + Create new family
  await page.fill("#member-name", "Yuki");
  await page.getByRole("button", { name: /Create new family/i }).click();
  await page.fill("#family-name", "Sato Family");
  await page.getByRole("button", { name: /Next: 3 preference questions/i }).click();

  // 3. Quiz Q1 (Tastes)
  await page.waitForSelector("text=Q1.");
  await page.getByRole("button", { name: /Mild Curry/i }).click();
  await page.screenshot({ path: path.join(OUT_DIR, "02-quiz-q1.png") });
  await page.getByRole("button", { name: /^Next$/i }).click();

  // 4. Quiz Q2 (Allergies & Dislikes)
  await page.waitForSelector("text=Q2.");
  await page.getByRole("button", { name: /^Dairy$/i }).click();
  await page.getByRole("button", { name: /Spicy food/i }).click();
  await page.screenshot({ path: path.join(OUT_DIR, "03-quiz-q2.png") });
  await page.getByRole("button", { name: /^Next$/i }).click();

  // 5. Quiz Q3 (Prep time & budget)
  await page.waitForSelector("text=Q3.");
  await page.getByRole("button", { name: /15 min/i }).click();
  await page.screenshot({ path: path.join(OUT_DIR, "04-quiz-q3.png") });
  await page.getByRole("button", { name: /Save & open family/i }).click();

  // 6. Lands on Home Dashboard "/"
  await page.waitForURL(BASE_URL + "/", { timeout: 10_000 });
  await page.waitForSelector("text=Sato Family");
  await page.screenshot({ path: path.join(OUT_DIR, "05-home-dashboard.png") });
  console.log("05 OK: Home Dashboard rendered for Sato Family");

  // 7. Tap Family bottom tab
  await page.locator('nav[aria-label="Mobile navigation"]').getByRole("link", { name: /Family/i }).click();
  await page.waitForURL("**/family", { timeout: 10_000 });
  await page.waitForSelector("text=Family members");
  await page.screenshot({ path: path.join(OUT_DIR, "06-family-page.png") });
  console.log("06 OK: /family page rendered");

  // 8. Tap Menu AI bottom tab
  await page.locator('nav[aria-label="Mobile navigation"]').getByRole("link", { name: /Menu AI/i }).click();
  await page.waitForURL("**/planner", { timeout: 10_000 });
  await page.waitForSelector("text=Plan your Nasu family box");
  await page.screenshot({ path: path.join(OUT_DIR, "07-planner.png") });
  console.log("07 OK: /planner page rendered");

  // 9. Open Family Voting Room & cast 1-tap vote as Yuki
  await page.goto(BASE_URL + "/vote/nasu-demo", { waitUntil: "networkidle" });
  await page.waitForSelector("text=Family dish voting");
  const voteBtn = page.getByRole("button", { name: /Tap to vote/i }).first();
  await voteBtn.click();
  await page.waitForSelector("text=Voted");
  await page.screenshot({ path: path.join(OUT_DIR, "08-family-vote.png") });
  console.log("08 OK: /vote/nasu-demo 1-tap vote cast");

  const videoPath = await page.video()?.path();
  await context.close();
  await browser.close();

  assert.equal(consoleErrors.length, 0, `Page errors: ${consoleErrors.join("; ")}`);
  console.log("VIDEO_SAVED:", videoPath);
  console.log("E2E_FLOW_PASSED (0 page errors)");
}

run().catch((err) => {
  console.error("E2E_FAILED:", err);
  process.exit(1);
});
