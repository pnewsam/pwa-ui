import { expect, test } from "@playwright/test";
import type { Locator, Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const header = (page: Page) => page.locator('[data-slot="app-shell-header"]');
const footer = (page: Page) => page.locator('[data-slot="app-shell-footer"]');

async function edges(locator: Locator) {
  const box = await locator.boundingBox();
  if (!box) throw new Error("Element is not visible.");
  return { top: box.y, bottom: box.y + box.height };
}

async function scrollToEnd(region: Locator) {
  await region.evaluate((element) => { element.scrollTop = element.scrollHeight; });
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/test-fixtures/field-notes");
  // Next's development badge sits on top of the first tab.
  await page.addStyleTag({ content: "nextjs-portal { display: none; }" });
});

test("navigation overlays content without hiding its first or last row", async ({ page }) => {
  await page.getByRole("button", { name: "Activity" }).click();
  const activity = page.getByTestId("activity-scroll");

  expect((await edges(activity)).top).toBe(0);
  expect((await edges(activity)).bottom).toBe(844);
  expect((await edges(activity.getByRole("heading", { level: 1 }))).top).toBeGreaterThanOrEqual((await edges(header(page))).bottom);
  await scrollToEnd(activity);
  expect((await edges(activity.getByRole("listitem").last())).bottom).toBeLessThanOrEqual((await edges(footer(page))).top);

  await page.getByRole("button", { name: "Home" }).click();
  const list = page.getByTestId("demo-refresh");
  await expect(page.locator('[data-view-key="projects"]')).toHaveCSS("padding-top", "0px");
  expect((await edges(list.getByRole("heading", { level: 1 }))).top).toBeGreaterThanOrEqual((await edges(header(page))).bottom);
  await scrollToEnd(list);
  expect((await edges(list.getByRole("button").last())).bottom).toBeLessThanOrEqual((await edges(footer(page))).top);

  const results = await new AxeBuilder({ page }).analyze();
  expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
});

test("a scroll view inside Main clears the tab bar", async ({ page }) => {
  await page.goto("/test-fixtures/scroll-restoration");
  const scroller = page.getByTestId("tab-scroller");
  // Repeat, because the space for the tab bar is only added once the app is running.
  await expect(async () => {
    await scrollToEnd(scroller);
    expect((await edges(scroller.getByText("Feed item 30"))).bottom).toBeLessThanOrEqual((await edges(footer(page))).top);
  }).toPass({ timeout: 10_000 });
});

test("content insets follow chrome that changes height", async ({ page, context }) => {
  await page.getByRole("button", { name: "Activity" }).click();
  const activity = page.getByTestId("activity-scroll");
  const padding = (side: "Top" | "Bottom") => activity.evaluate((element, key) => Number.parseFloat(getComputedStyle(element)[`padding${key}`]), side);
  const initialTop = await padding("Top");

  await context.setOffline(true);
  await expect(page.getByText("You’re offline. Everything here still works.")).toBeVisible();
  await expect.poll(() => padding("Top")).toBeGreaterThan(initialTop + 40);
  await context.setOffline(false);
  await expect.poll(() => padding("Top")).toBe(initialTop);

  expect(await padding("Bottom")).toBeGreaterThan(0);
  await page.evaluate(() => document.documentElement.setAttribute("data-pwa-keyboard-open", ""));
  await expect.poll(() => padding("Bottom")).toBe(0);
});

test("touches between header controls reach the content", async ({ page }) => {
  const slotAt = (x: number, y: number) => page.evaluate(([left, top]) => Boolean(document.elementFromPoint(left, top)?.closest('[data-slot="app-shell-main"]')), [x, y]);
  // Content only extends under the header once the app is running.
  await expect.poll(() => slotAt(90, 28)).toBe(true);
  await page.getByRole("button", { name: "New project" }).click({ trial: true });
});

test("hidden tab labels keep their accessible names", async ({ page }) => {
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("checkbox", { name: "Show tab labels" }).uncheck();
  await page.getByRole("button", { name: "Home" }).click();
  await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();
  const box = await page.getByRole("button", { name: "Home" }).boundingBox();
  expect(box?.height).toBeGreaterThanOrEqual(44);
});

test("the active pill slides to the chosen tab and labels are not clipped", async ({ page }) => {
  const bar = page.locator('[data-slot="tab-bar"]');
  const pill = bar.locator('[data-slot="tab-bar-indicator"]');
  await expect(pill).toBeVisible();
  const { start, intermediate, end } = await pill.evaluate(async (indicator) => {
    await document.fonts.ready;
    const left = () => indicator.getBoundingClientRect().left;
    const start = left();
    indicator.parentElement!.querySelector<HTMLElement>('[data-slot="tab-bar-item"]:last-child')!.click();
    await new Promise(requestAnimationFrame);

    // Sample the transition itself, even when the runner drops frames.
    const slide = indicator.getAnimations().find((animation) => (animation as CSSTransition).transitionProperty === "transform");
    if (!slide?.effect) throw new Error("The tab indicator did not start a slide.");
    slide.pause();
    slide.currentTime = Number(slide.effect.getTiming().duration) / 4;
    const intermediate = left();
    slide.finish();
    return { start, intermediate, end: left() };
  });
  const target = await page.getByRole("button", { name: "Settings" }).boundingBox();
  expect(end).toBeCloseTo(target?.x ?? 0, 0);
  expect(intermediate).toBeGreaterThan(start + 5);
  expect(intermediate).toBeLessThan(end - 5);

  const clipped = await bar.locator('[data-slot="tab-bar-item"] > span:first-child').evaluateAll((labels) => labels.filter((label) => label.scrollHeight > label.clientHeight).length);
  expect(clipped).toBe(0);
});

test("the active pill does not slide under reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.getByRole("button", { name: "Settings" }).click();
  const pill = page.locator('[data-slot="tab-bar-indicator"]');
  const settings = page.getByRole("button", { name: "Settings" });
  // Item offsets are whole pixels, so allow for rounding.
  await expect.poll(async () => Math.abs(((await pill.boundingBox())?.x ?? 0) - ((await settings.boundingBox())?.x ?? 999))).toBeLessThan(1);
  expect(await pill.evaluate((element) => Number.parseFloat(getComputedStyle(element).transitionDuration))).toBeLessThanOrEqual(0.001);
});

test("floating tabs are roomy and shrink to fit five on a narrow phone", async ({ page }) => {
  const bar = page.locator('[data-slot="tab-bar"]');
  const item = await bar.locator('[data-slot="tab-bar-item"]').first().boundingBox();
  expect(item?.width).toBeGreaterThanOrEqual(80);
  expect(item?.height).toBeGreaterThanOrEqual(52);

  await page.setViewportSize({ width: 320, height: 640 });
  const fit = await bar.evaluate((element) => {
    const items = element.querySelectorAll('[data-slot="tab-bar-item"]');
    for (let index = items.length; index < 5; index += 1) element.append(items[1].cloneNode(true));
    const { left, right } = element.getBoundingClientRect();
    return { left, right, overflow: element.scrollWidth - element.clientWidth, width: items[0].getBoundingClientRect().width };
  });
  expect(fit.left).toBeGreaterThanOrEqual(16);
  expect(fit.right).toBeLessThanOrEqual(304);
  expect(fit.overflow).toBeLessThanOrEqual(0);
  expect(fit.width).toBeGreaterThanOrEqual(44);
});
