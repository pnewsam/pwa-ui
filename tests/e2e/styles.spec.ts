import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const viewport = { width: 390, height: 844 };

async function openNote(page: Page) {
  await page.getByRole("button", { name: "New project" }).click();
  const sheet = page.locator('[data-slot="bottom-sheet-content"]');
  await expect(sheet).toBeVisible();
  await sheet.evaluate((element) => Promise.all(element.getAnimations().map((animation) => animation.finished)));
  return sheet;
}

test.beforeEach(async ({ page }) => {
  await page.setViewportSize(viewport);
  await page.goto("/test-fixtures/field-notes");
  // Next's development badge sits on top of the first tab.
  await page.addStyleTag({ content: "nextjs-portal { display: none; }" });
});

test("the demo opens in the soft style with plain rows", async ({ page }) => {
  await expect(page.locator("html")).toHaveAttribute("data-pwa-style", "soft");
  const row = page.locator('[data-slot="list-item"]').first();
  await expect(row).toHaveCSS("border-top-width", "0px");
  await expect(row.locator('[data-slot="list-item-title"]')).toHaveCSS("font-size", "17px");
  expect((await row.boundingBox())?.height).toBeGreaterThanOrEqual(44);
});

test("soft sheets are inset, stay on screen, and close", async ({ page }) => {
  const sheet = await openNote(page);
  await expect.poll(async () => (await sheet.boundingBox())?.x).toBe(8);
  expect((await sheet.boundingBox())?.width).toBe(viewport.width - 16);
  // Wait for the open position itself: the opening animation may not have started yet.
  await expect.poll(async () => {
    const box = await sheet.boundingBox();
    return box ? Math.round(box.y + box.height) : 0;
  }).toBe(viewport.height - 8);
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(sheet).toBeHidden();
});

test("classic keeps outlined rows and full-width sheets", async ({ page }) => {
  await page.getByRole("button", { name: "Settings" }).click();
  await page.getByRole("radio", { name: "Classic" }).check();
  await expect(page.locator("html")).not.toHaveAttribute("data-pwa-style");
  await page.getByRole("button", { name: "Home" }).click();
  const sheet = await openNote(page);
  await expect.poll(async () => (await sheet.boundingBox())?.x).toBe(0);
  expect((await sheet.boundingBox())?.width).toBe(viewport.width);
  await expect(sheet).toHaveCSS("border-top-left-radius", "28px");
  await expect(sheet).toHaveCSS("border-bottom-left-radius", "0px");
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(sheet).toBeHidden();
  await expect(page.locator('[data-slot="list-item"]').first()).toHaveCSS("border-top-width", "1px");
});

test("leaving the demo removes its style from the document", async ({ page }) => {
  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("link", { name: "Documentation" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("html")).not.toHaveAttribute("data-pwa-style");
});

test("styled pages have no detectable accessibility violations", async ({ page }) => {
  for (const path of ["/test-fixtures/field-notes", "/guides/styles", "/components/list"]) {
    await page.goto(path);
    if (!path.startsWith("/test-fixtures")) await expect(page.locator(".pd-panel article, .pd-panel .example-panel")).toBeVisible();
    await page.locator(".pd-panel").evaluateAll((panels) => Promise.all(panels.flatMap((panel) => panel.getAnimations().map(({ finished }) => finished))));
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
  }
});
