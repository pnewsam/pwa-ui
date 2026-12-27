import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const viewport = { width: 390, height: 844 };
const menuWidth = 320;
// Empty space below the menu rows: mouse drags that start on a button are ignored.
const dragY = 620;

const content = '[data-slot="side-menu-content"]';

/** How far the menu reaches over the app, or 0 when it is closed. */
async function menuReach(page: Page) {
  return page.evaluate((selector) => document.querySelector(selector)?.getBoundingClientRect().right ?? 0, content);
}

/** Drags with the mouse, then records where the menu is on each frame after release. */
async function drag(page: Page, from: number, to: number) {
  await page.mouse.move(from, dragY);
  await page.mouse.down();
  await page.mouse.move(to, dragY, { steps: 8 });
  await page.evaluate(() => new Promise(requestAnimationFrame));
  const midway = await menuReach(page);
  await page.evaluate((selector) => {
    const frames: number[] = [];
    (window as unknown as { releaseFrames: number[] }).releaseFrames = frames;
    const until = performance.now() + 600;
    const sample = () => {
      const menu = document.querySelector(selector);
      if (menu) frames.push(menu.getBoundingClientRect().right);
      if (performance.now() < until) requestAnimationFrame(sample);
    };
    requestAnimationFrame(sample);
  }, content);
  await page.mouse.up();
  await page.waitForTimeout(650);
  const released = await page.evaluate(() => (window as unknown as { releaseFrames: number[] }).releaseFrames);
  return { midway, released };
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(viewport);
  await page.goto("/test-fixtures/field-notes");
  // Next's development badge sits on top of the first tab.
  await page.addStyleTag({ content: "nextjs-portal { display: none; }" });
  await page.getByRole("button", { name: "Settings" }).click();
});

test("the menu works alongside the tab bar, and choosing an item opens it", async ({ page }) => {
  await expect(page.locator('[data-slot="tab-bar"]')).toBeVisible();
  await page.getByRole("button", { name: "Open menu" }).click();
  const menu = page.getByRole("dialog", { name: "Menu" });
  await expect.poll(() => menuReach(page)).toBeCloseTo(menuWidth, 0);
  expect((await menu.boundingBox())?.height).toBe(viewport.height);

  const results = await new AxeBuilder({ page })
    // Base UI's focus guards take the button role in WebKit; they are never announced as controls.
    .exclude("[data-base-ui-focus-guard]")
    .analyze();
  expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);

  await menu.getByRole("button", { name: "Lisbon trip" }).click();
  await expect(menu).toBeHidden();
  await expect(page.getByRole("heading", { name: "Lisbon trip" })).toBeVisible();
});

test("the side menu can be turned off without affecting the tab bar", async ({ page }) => {
  await page.getByRole("checkbox", { name: "Side menu" }).uncheck();
  await expect(page.getByRole("button", { name: "Open menu" })).toHaveCount(0);
  await expect(page.locator('[data-slot="tab-bar"]')).toBeVisible();
  await drag(page, 6, 226);
  await expect(page.locator(content)).toHaveCount(0);
});

test("tapping the app and pressing Escape both close the menu", async ({ page }) => {
  const trigger = page.getByRole("button", { name: "Open menu" });
  const menu = page.getByRole("dialog", { name: "Menu" });
  await trigger.click();
  await expect.poll(() => menuReach(page)).toBeCloseTo(menuWidth, 0);
  await page.mouse.click(viewport.width - 20, 420);
  await expect(menu).toBeHidden();
  await trigger.click();
  await expect(menu).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(menu).toBeHidden();
  await expect(trigger).toBeFocused();
});

test("the menu follows a swipe, and slides on from where it is released", async ({ page }) => {
  const menu = page.getByRole("dialog", { name: "Menu" });
  const opening = await drag(page, 6, 226);
  expect(opening.midway).toBeGreaterThan(150);
  expect(opening.midway).toBeLessThan(260);
  await expect.poll(() => menuReach(page)).toBeCloseTo(menuWidth, 0);

  const closing = await drag(page, 300, 80);
  expect(closing.midway).toBeLessThan(200);
  // It slides away from where it was released instead of vanishing.
  expect(closing.released.some((reach) => reach > 5 && reach < closing.midway - 5)).toBe(true);
  await expect(menu).toBeHidden();
});

test("an edge swipe does not open the menu on a detail screen", async ({ page }) => {
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Lisbon trip" }).click();
  await expect(page.getByRole("button", { name: "Back to projects" })).toBeVisible();
  await expect(page.getByRole("dialog", { name: "Menu" })).toBeHidden();
  await drag(page, 6, 226);
  await expect(page.locator('[data-slot="side-menu-content"]')).toHaveCount(0);
});

test.describe("touch", () => {
  test.use({ hasTouch: true });

  test("swiping across a row closes the menu without choosing the row", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Real touch input needs the Chrome DevTools Protocol.");
    await page.getByRole("button", { name: "Open menu" }).click();
    const menu = page.getByRole("dialog", { name: "Menu" });
    await expect.poll(() => menuReach(page)).toBeCloseTo(menuWidth, 0);
    const row = await menu.getByRole("button", { name: "Lisbon trip" }).boundingBox();
    const y = (row?.y ?? 0) + (row?.height ?? 0) / 2;

    const client = await page.context().newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 280, y }] });
    for (let x = 260; x >= 80; x -= 20) {
      await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y }] });
    }
    await expect.poll(() => menuReach(page)).toBeLessThan(200);
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });

    await expect(menu).toBeHidden();
      await expect(page.getByTestId("settings-scroll")).toBeVisible();
  });

  test("a touch swipe from the left edge opens the menu", async ({ page, browserName }) => {
    test.skip(browserName !== "chromium", "Real touch input needs the Chrome DevTools Protocol.");
    const client = await page.context().newCDPSession(page);
    await client.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{ x: 6, y: dragY }] });
    for (let x = 26; x <= 246; x += 20) {
      await client.send("Input.dispatchTouchEvent", { type: "touchMove", touchPoints: [{ x, y: dragY }] });
    }
    await client.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] });
    await expect(page.getByRole("dialog", { name: "Menu" })).toBeVisible();
    await expect.poll(() => menuReach(page)).toBeCloseTo(menuWidth, 0);
  });
});
