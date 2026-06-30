import { test, expect } from "@playwright/test";

/* ============================================================
   AudioHUD — visibility, positioning, overlap, and bubble.
   ============================================================ */

test.describe("AudioHUD presence", () => {
  test("sound button is visible on home page", async ({ page }) => {
    // Home is heavy (WebGL/three.js) — stop waiting after DOM ready, not full load.
    await page.goto("/", { waitUntil: "domcontentloaded" });
    const btn = page.locator("button[aria-label='Enable sound']");
    await expect(btn).toBeVisible({ timeout: 8000 });
  });

  test("sound button is visible on /about", async ({ page }) => {
    await page.goto("/about");
    await page.waitForTimeout(400);
    const btn = page.locator("button[aria-label='Enable sound']");
    await expect(btn).toBeVisible();
  });

  test("sound button is visible on /case-studies", async ({ page }) => {
    await page.goto("/case-studies");
    await page.waitForTimeout(400);
    const btn = page.locator("button[aria-label='Enable sound']");
    await expect(btn).toBeVisible();
  });

  test("sound button is visible on /cv", async ({ page }) => {
    await page.goto("/cv");
    await page.waitForTimeout(400);
    const btn = page.locator("button[aria-label='Enable sound']");
    await expect(btn).toBeVisible();
  });
});

test.describe("AudioHUD bubble", () => {
  test("hint bubble appears within 4s of page load", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    // Wait for AudioHUD dynamic import to mount first
    await expect(page.locator("button[aria-label='Enable sound']")).toBeVisible({ timeout: 8000 });
    // Then wait for the 1400ms delayed bubble
    const bubble = page.locator('[role="status"]:has-text("Turn sound on")');
    await expect(bubble).toBeVisible({ timeout: 4000 });
  });

  test("hint bubble appears on /about too", async ({ page }) => {
    await page.goto("/about");
    await expect(page.locator("button[aria-label='Enable sound']")).toBeVisible({ timeout: 3000 });
    const bubble = page.locator('[role="status"]:has-text("Turn sound on")');
    await expect(bubble).toBeVisible({ timeout: 4000 });
  });

  test("hint bubble disappears after clicking sound button", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await expect(page.locator("button[aria-label='Enable sound']")).toBeVisible({ timeout: 8000 });
    const bubble = page.locator('[role="status"]:has-text("Turn sound on")');
    await expect(bubble).toBeVisible({ timeout: 4000 });

    await page.click("button[aria-label='Enable sound']");
    await expect(bubble).not.toBeVisible();
  });

  test("sound button becomes mute after click", async ({ page }) => {
    await page.goto("/");
    await page.waitForTimeout(600);
    await page.click("button[aria-label='Enable sound']");
    const muteBtn = page.locator("button[aria-label='Mute sound']");
    await expect(muteBtn).toBeVisible();
  });
});

test.describe("AudioHUD layout — no overlap with HUD chapter counter", () => {
  test("sound button and chapter counter do not overlap on home page", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    // Wait for JS to render both elements
    await page.waitForTimeout(1200);

    const soundBtn = page.locator("button[aria-label='Enable sound']");
    const chapterHUD = page.locator("[aria-live='polite'][aria-atomic='true']"); // HUD counter

    const soundBox = await soundBtn.boundingBox();
    const hudBox   = await chapterHUD.boundingBox();

    // Both must be rendered
    expect(soundBox).not.toBeNull();
    expect(hudBox).not.toBeNull();

    if (!soundBox || !hudBox) return;

    // Check that their bounding boxes do NOT intersect
    const noOverlapX =
      soundBox.x + soundBox.width <= hudBox.x ||
      hudBox.x + hudBox.width <= soundBox.x;
    const noOverlapY =
      soundBox.y + soundBox.height <= hudBox.y ||
      hudBox.y + hudBox.height <= soundBox.y;

    const noOverlap = noOverlapX || noOverlapY;
    expect(noOverlap).toBe(true);
  });

  test("sound button stays within viewport bounds", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);

    const soundBtn = page.locator("button[aria-label='Enable sound']");
    const box = await soundBtn.boundingBox();
    expect(box).not.toBeNull();

    if (!box) return;
    const vw = await page.evaluate(() => window.innerWidth);
    const vh = await page.evaluate(() => window.innerHeight);

    expect(box.x).toBeGreaterThan(0);
    expect(box.y).toBeGreaterThan(0);
    expect(box.x + box.width).toBeLessThanOrEqual(vw + 1); // +1 for subpixel
    expect(box.y + box.height).toBeLessThanOrEqual(vh + 1);
  });

  test("sound button is in bottom-right quadrant of viewport", async ({ page }) => {
    await page.goto("/", { waitUntil: "domcontentloaded" });
    await page.waitForTimeout(800);

    const soundBtn = page.locator("button[aria-label='Enable sound']");
    const box = await soundBtn.boundingBox();
    expect(box).not.toBeNull();

    if (!box) return;
    const vw = await page.evaluate(() => window.innerWidth);
    const vh = await page.evaluate(() => window.innerHeight);

    // button center should be in right half and bottom half
    expect(box.x + box.width / 2).toBeGreaterThan(vw / 2);
    expect(box.y + box.height / 2).toBeGreaterThan(vh / 2);
  });
});
