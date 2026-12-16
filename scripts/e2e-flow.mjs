import fs from "node:fs";
import path from "node:path";
import assert from "node:assert/strict";
import { chromium } from "playwright";

const BASE_URL = process.env.E2E_BASE_URL || "http://127.0.0.1:3099";
const OUT_DIR =
  process.env.E2E_OUT_DIR || path.join(process.cwd(), "e2e-artifacts");

fs.mkdirSync(OUT_DIR, { recursive: true });

async function humanType(page, selector, text) {
  const loc = page.locator(selector);
  await loc.click();
  await loc.fill("");
  await page.keyboard.type(text, { delay: 95 });
}

async function run() {
  const browser = await chromium.launch({
    channel: "chrome",
    headless: true,
    slowMo: 520,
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
  const httpErrors = [];
  page.on("pageerror", (err) => consoleErrors.push(err.message));
  page.on("response", (res) => {
    if (res.status() >= 400 && !res.url().includes("favicon.ico")) {
      httpErrors.push(`${res.status()} ${res.url()}`);
    }
  });

  // 1. Open "/" while signed out -> redirects to /login
  await page.goto(BASE_URL + "/", { waitUntil: "networkidle" });
  await page.waitForURL("**/login", { timeout: 10_000 });
  await humanType(page, "#member-name", "Yuki");
  await page.getByRole("button", { name: /Create new family/i }).click();
  await humanType(page, "#family-name", "Sato Family");
  await page.screenshot({ path: path.join(OUT_DIR, "01-login.png") });
  await page.getByRole("button", { name: /Next: 3 preference questions/i }).click();

  // 2. Quiz Q1 (Tastes)
  await page.waitForSelector("text=Q1.");
  await page.getByRole("button", { name: /Mild Curry/i }).click();
  await page.screenshot({ path: path.join(OUT_DIR, "02-quiz-q1.png") });
  await page.getByRole("button", { name: /^Next$/i }).click();

  // 3. Quiz Q2 (Allergies & Dislikes)
  await page.waitForSelector("text=Q2.");
  await page.getByRole("button", { name: /^Dairy$/i }).click();
  await page.getByRole("button", { name: /Spicy food/i }).click();
  await page.screenshot({ path: path.join(OUT_DIR, "03-quiz-q2.png") });
  await page.getByRole("button", { name: /^Next$/i }).click();

  // 4. Quiz Q3 (Prep time & budget)
  await page.waitForSelector("text=Q3.");
  await page.getByRole("button", { name: /15 min/i }).click();
  await page.screenshot({ path: path.join(OUT_DIR, "04-quiz-q3.png") });
  await page.getByRole("button", { name: /Save & open family/i }).click();

  // 5. Home Dashboard "/"
  await page.waitForURL(BASE_URL + "/", { timeout: 10_000 });
  await page.waitForSelector("text=Sato Family");
  await page.screenshot({ path: path.join(OUT_DIR, "05-home-dashboard.png") });
  console.log("05 OK: Home Dashboard");

  // 6. Family Manager (/family)
  await page
    .locator('nav[aria-label="Mobile navigation"]')
    .getByRole("link", { name: /Family/i })
    .click();
  await page.waitForURL("**/family", { timeout: 10_000 });
  await page.waitForSelector("text=Family members");
  await page.screenshot({ path: path.join(OUT_DIR, "06-family-page.png") });
  console.log("06 OK: Family page");

  // 7. Morning AI Planner (/planner) -> Generate today's morning menu -> Launch vote
  await page
    .locator('nav[aria-label="Mobile navigation"]')
    .getByRole("link", { name: /Menu AI/i })
    .click();
  await page.waitForURL("**/planner", { timeout: 10_000 });
  await page
    .getByRole("button", { name: /Generate today's morning menu/i })
    .click();
  await page.waitForSelector("text=Launch family voting mode", {
    timeout: 25_000,
  });
  await page.screenshot({
    path: path.join(OUT_DIR, "07-planner-morning-ai.png"),
  });
  console.log("07 OK: Morning AI generated menu");

  await page
    .getByRole("button", { name: /Launch family voting mode/i })
    .click();
  await page.waitForURL("**/vote/**", { timeout: 10_000 });

  // 8. Family Voting (/vote/[roomId]) -> Vote -> Assert next-step CTA is below dishes
  await page.waitForSelector("text=Family dish voting");
  await page.getByRole("button", { name: /Tap to vote/i }).first().click();
  await page.waitForSelector("text=Voted");

  const nextStepBtn = page.getByTestId("vote-next-step-btn");
  await nextStepBtn.scrollIntoViewIfNeeded();
  const layoutCheck = await page.evaluate(() => {
    const cards = Array.from(document.querySelectorAll("article.furrow-entry"));
    const maxCardBottom = Math.max(
      ...cards.map((c) => c.getBoundingClientRect().bottom + window.scrollY)
    );
    const btn = document.querySelector('[data-testid="vote-next-step-btn"]');
    const btnTop = btn ? btn.getBoundingClientRect().top + window.scrollY : 0;
    return { maxCardBottom, btnTop };
  });
  assert.ok(
    layoutCheck.btnTop > layoutCheck.maxCardBottom,
    `Next-step button (docY=${layoutCheck.btnTop}) must sit below voting cards (maxBottom=${layoutCheck.maxCardBottom})`
  );
  await page.screenshot({ path: path.join(OUT_DIR, "08-family-vote.png") });
  console.log("08 OK: Family vote cast & bottom next-step CTA verified");

  await nextStepBtn.click();
  await page.waitForURL("**/checkout**", { timeout: 10_000 });
  const orderedKitId =
    new URL(page.url()).searchParams.get("kits")?.split(",")[0] ?? "";

  // 9. Step 3 Fulfillment (/checkout) -> Verify 3 modes in exact order -> Locker Pickup
  const btnDelivery = page.getByTestId("fulfillment-delivery");
  const btnLocker = page.getByTestId("fulfillment-locker");
  const btnTakeaway = page.getByTestId("fulfillment-takeaway");
  await btnDelivery.waitFor({ state: "visible" });
  const boxDel = await btnDelivery.boundingBox();
  const boxLock = await btnLocker.boundingBox();
  const boxTake = await btnTakeaway.boundingBox();
  assert.ok(boxDel && boxLock && boxTake, "All 3 Step-3 modes must render");
  assert.ok(
    boxDel.y <= boxLock.y && boxLock.y <= boxTake.y,
    "Step 3 modes must appear in order: Delivery -> Locker -> Take away"
  );

  // Preview Supermarket take-away first, then select Locker pickup
  await btnTakeaway.click();
  await page.waitForSelector("text=Seiyu Higashi-Omiya");
  await btnLocker.click();
  await page.waitForSelector("text=Higashi-Omiya Station East Exit");
  await page.screenshot({ path: path.join(OUT_DIR, "09-checkout-pickup.png") });
  console.log("09 OK: All 3 Step-3 fulfillment options verified in order");

  await page.getByRole("button", { name: /Confirm locker pickup/i }).click();
  await page.waitForURL("**/order/**", { timeout: 10_000 });

  // 10. Order Sheet -> Kitchen Fulfillment Ops -> Back to Order Unlock PIN/QR
  await page.waitForSelector("text=Order received");
  await page.getByRole("link", { name: /Update status in Kitchen board/i }).click();
  await page.waitForURL("**/kitchen**", { timeout: 10_000 });
  await page.waitForSelector("text=Source farmers & supermarkets");
  await page.getByRole("button", { name: /^Sourced$/i }).first().click();
  await page.getByRole("button", { name: /^Packing$/i }).first().click();
  await page.getByRole("button", { name: /Load locker/i }).first().click();
  await page.waitForSelector("text=PIN ", { timeout: 10_000 });
  await page.screenshot({ path: path.join(OUT_DIR, "10a-kitchen-ops.png") });
  console.log("10a OK: Kitchen farmer/supermarket sourcing & locker loading verified");

  await page.getByRole("link", { name: /Family tracker/i }).first().click();
  await page.waitForURL("**/order/**", { timeout: 10_000 });
  const passCard = page.getByTestId("pickup-pass-card");
  await passCard.waitFor({ state: "visible", timeout: 10_000 });
  await passCard.scrollIntoViewIfNeeded();
  await page.waitForSelector("text=Sourced from local farmers & supermarkets");
  await page.screenshot({ path: path.join(OUT_DIR, "10b-order-pass.png") });
  console.log("10b OK: Order pickup QR/PIN & supplier traceability verified");

  await page.getByRole("link", { name: /Finished eating\? Rate taste/i }).click();
  await page.waitForURL("**/feedback**", { timeout: 10_000 });
  const selectedFeedbackKit = await page.locator("#fb-kit").inputValue();
  assert.equal(
    selectedFeedbackKit,
    orderedKitId,
    "Feedback page should preselect the ordered winning kit"
  );

  // 11. Post-Meal Taste Feedback (/feedback)
  await page.waitForSelector("text=How did tonight's dinner taste?");
  await page.getByRole("button", { name: /^Sweet$/i }).click();
  await page.getByRole("button", { name: /Kids loved it/i }).click();
  await humanType(
    page,
    "#fb-note",
    "Leeks were super sweet, kids asked for seconds!"
  );
  await page
    .getByRole("button", { name: /Save family taste feedback/i })
    .click();
  await page.waitForSelector("text=Recent family taste log");
  await page.screenshot({ path: path.join(OUT_DIR, "11-feedback.png") });
  console.log("11 OK: Post-meal feedback saved");

  const videoPath = await page.video()?.path();
  await context.close();
  await browser.close();

  assert.equal(
    consoleErrors.length,
    0,
    `Page errors: ${consoleErrors.join("; ")}`
  );
  assert.equal(
    httpErrors.length,
    0,
    `HTTP errors: ${httpErrors.join("; ")}`
  );
  console.log("VIDEO_SAVED:", videoPath);
  console.log("FULL_E2E_FLOW_PASSED (0 page errors, 0 HTTP errors)");
}

run().catch((err) => {
  console.error("E2E_FAILED:", err);
  process.exit(1);
});
