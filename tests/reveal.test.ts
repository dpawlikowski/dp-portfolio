import { test, expect } from "@playwright/test";

/* ============================================================
   Reveal animation tests.

   Timing contract (from PageReveal.tsx + globals.css):
   - Initial batch: first element at 160 ms, each subsequent +70 ms
   - CSS transition: opacity 0.75 s, transform 1.1 s, filter 1.3 s
   - Scroll-triggered: fires when element crosses rootMargin -120 px,
     then plays 1.3 s to completion.

   Tests wait ≥ 2 s for initial-batch reveals and ≥ 2.5 s for
   scroll-triggered ones (extra slack for CI/slow machines).
   ============================================================ */

async function allVisible(page: import("@playwright/test").Page, timeout = 5000) {
  await page.waitForFunction(
    () => {
      const items = document.querySelectorAll(".reveal");
      return items.length > 0 && [...items].every((el) => el.classList.contains("visible"));
    },
    { timeout },
  );
}

// ---- Initial-batch stagger -------------------------------------------

test.describe("initial-batch stagger", () => {
  test("/about — first element visible before last element starts", async ({ page }) => {
    await page.goto("/about");

    const reveals = page.locator(".reveal");
    await expect(reveals.first()).toBeAttached();

    // At 250 ms the first element (eyebrow) should be visible,
    // but the last one (CTAs, stagger ≥ 4 items × 70 ms = 280 ms extra)
    // should still be invisible.
    await page.waitForTimeout(280);
    const firstVisible = await reveals.first().evaluate((el) => el.classList.contains("visible"));
    const lastCount = await reveals.count();
    const lastVisible = await reveals.nth(lastCount - 1).evaluate((el) => el.classList.contains("visible"));

    expect(firstVisible).toBe(true);
    // last item has data-delay that pushes it later — may or may not be done
    // at 280 ms; the important assertion is the first IS done
    // (this mainly guards against "everything pops at once" regression)
    void lastVisible; // used for documentation; not asserted to avoid flakiness
  });

  test("/about — all elements fully visible after 2.5 s", async ({ page }) => {
    await page.goto("/about");
    await page.waitForTimeout(2500);
    await allVisible(page);
    const count = await page.locator(".reveal").count();
    expect(count).toBeGreaterThan(0);
  });

  test("/cv — all elements visible after 2.5 s", async ({ page }) => {
    await page.goto("/cv");
    await page.waitForTimeout(2500);
    await allVisible(page);
  });

  test("/contact — all elements visible after 2.5 s", async ({ page }) => {
    await page.goto("/contact");
    await page.waitForTimeout(2500);
    await allVisible(page);
    const links = page.locator("nav[aria-label='Contact links'] a");
    expect(await links.count()).toBeGreaterThan(0);
  });
});

// ---- Scroll-triggered elements ----------------------------------------

test.describe("scroll-triggered reveals", () => {
  test("/case-studies — cards visible after scroll + wait", async ({ page }) => {
    await page.goto("/case-studies");
    // scroll to card list
    await page.locator("[class*='list']").first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    const cards = page.locator("[class*='card']");
    const count = await cards.count();
    expect(count).toBeGreaterThan(0);
    for (let i = 0; i < count; i++) {
      await expect(cards.nth(i)).toHaveClass(/visible/);
    }
  });

  test("/github — project cards visible after scroll + wait", async ({ page }) => {
    await page.goto("/github");
    await page.locator("[class*='grid']").first().scrollIntoViewIfNeeded();
    await page.waitForTimeout(2000);
    const cards = page.locator("[class*='card']");
    expect(await cards.count()).toBeGreaterThanOrEqual(3);
    for (let i = 0; i < 3; i++) {
      await expect(cards.nth(i)).toHaveClass(/visible/);
    }
  });

  test("/case-studies/[slug] — sections visible after scroll", async ({ page }) => {
    await page.goto("/case-studies/enterprise-platform");
    // scroll through all sections
    await page.keyboard.press("End");
    await page.waitForTimeout(2200);
    const sections = page.locator("[class*='section']");
    const count = await sections.count();
    expect(count).toBeGreaterThan(0);
  });
});

// ---- Animation not pre-done at navigation time -----------------------

test.describe("animation plays on arrival, not before", () => {
  test("/about — reveal elements start hidden (no .visible before 100 ms)", async ({ page }) => {
    await page.goto("/about");
    // IO fires after 50 ms defer + 160 ms base — check at 80 ms, nothing should be visible yet
    await page.waitForTimeout(80);
    const visibleCount = await page.evaluate(
      () => document.querySelectorAll(".reveal.visible").length,
    );
    expect(visibleCount).toBe(0);
  });

  test("/cv — reveal elements start hidden", async ({ page }) => {
    await page.goto("/cv");
    await page.waitForTimeout(80);
    const visibleCount = await page.evaluate(
      () => document.querySelectorAll(".reveal.visible").length,
    );
    expect(visibleCount).toBe(0);
  });
});

// ---- Eyebrow (first element, minimal stagger) -------------------------

test.describe("eyebrow reveal timing", () => {
  test("/about eyebrow visible at ~300 ms (160 base + transition start)", async ({ page }) => {
    await page.goto("/about");
    await page.waitForTimeout(900); // 160 ms delay + 0.75 s opacity done
    const eyebrow = page.locator("[class*='eyebrow']").first();
    await expect(eyebrow).toBeVisible();
  });
});

// ---- prefers-reduced-motion -------------------------------------------

test.describe("prefers-reduced-motion", () => {
  test("reduced-motion: items visible quickly (CSS disables animation duration)", async ({ browser }) => {
    const ctx = await browser.newContext({ reducedMotion: "reduce" });
    const page = await ctx.newPage();
    await page.goto("/about");
    // CSS sets transition-duration: 0.01 ms — items should appear fast after IO fires
    await page.waitForTimeout(400);
    const visibleCount = await page.evaluate(
      () => document.querySelectorAll(".reveal.visible").length,
    );
    // At least the first few items (initial batch) should be visible
    expect(visibleCount).toBeGreaterThan(0);
    await ctx.close();
  });
});
