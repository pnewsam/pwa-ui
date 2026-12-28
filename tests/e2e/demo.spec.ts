import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";

async function pullToRefresh(region: Locator) {
  const box = await region.boundingBox();
  if (!box) throw new Error("Refresh viewport is not visible.");
  const pointer = { pointerId: 81, pointerType: "touch", isPrimary: true, button: 0, buttons: 1 };
  await region.evaluate((element) => { element.scrollTop = 0; });
  await region.dispatchEvent("pointerdown", { ...pointer, clientX: box.x + box.width / 2, clientY: box.y + 18 });
  await region.dispatchEvent("pointermove", { ...pointer, clientX: box.x + box.width / 2, clientY: box.y + 190 });
  await region.dispatchEvent("pointerup", { ...pointer, buttons: 0, clientX: box.x + box.width / 2, clientY: box.y + 190 });
}

test("promotes a responsive showcase without leaking app containment into docs", async ({ page }) => {
  await page.setViewportSize({ width: 1180, height: 900 });
  await page.goto("/introduction");
  await expect(page.getByRole("link", { name: /Try the demo/ })).toBeVisible();

  await page.getByRole("link", { name: /Try the demo/ }).click();
  await expect(page).toHaveURL(/\/demo$/);
  await expect(page.locator("html")).toHaveAttribute("data-pwa-app-root", "");
  await expect(page.locator('[data-pwa-app-mount]')).toBeVisible();
  await expect(page.locator('[data-slot="app-shell"]')).toBeVisible();
  const frame = await page.getByTestId("demo-frame").boundingBox();
  expect(frame?.width).toBeLessThanOrEqual(433);
  expect(frame?.height).toBeLessThanOrEqual(833);
  const send = await page.getByRole("button", { name: "Send", exact: true }).boundingBox();
  expect(send && frame ? frame.x + frame.width - send.x - send.width : 0).toBeGreaterThanOrEqual(12);
  expect(send && frame ? frame.y + frame.height - send.y - send.height : 0).toBeGreaterThanOrEqual(8);

  await page.getByRole("button", { name: "Open menu" }).click();
  await page.getByRole("link", { name: "Documentation" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.locator("html")).not.toHaveAttribute("data-pwa-app-root", "");
  await expect(page.locator('iframe[title="PWA UI demo app"]')).toBeVisible();
  await page.goBack();
  await expect(page.locator('[data-slot="app-shell"]')).toBeVisible();
  await page.goBack();
  await expect(page).toHaveURL(/#introduction$/);
  const panel = page.locator(".pd-panel-body");
  await expect(panel.locator("article")).toBeVisible();
  await panel.evaluate((element) => { element.scrollTop = 300; });
  await expect.poll(() => panel.evaluate((element) => element.scrollTop)).toBeGreaterThan(0);
});

test("drives the native-feel showcase flow on a phone viewport", async ({ page, context }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/test-fixtures/field-notes");
  const refreshRegion = page.getByTestId("demo-refresh");

  await pullToRefresh(refreshRegion);
  await expect(page.getByRole("button", { name: /Birthday dinner/ })).toBeVisible();

  const project = page.getByRole("button", { name: /Kitchen remodel/ });
  const stack = page.locator('[data-slot="stack-navigator"]');
  const homeStackHeight = await stack.evaluate((element) => element.getBoundingClientRect().height);
  await project.click();
  await expect(stack).toHaveAttribute("data-depth", "2");
  await expect(page.locator('[data-view-key="kitchen"]')).toBeFocused();
  await expect(page.getByRole("navigation", { name: "Primary" })).toBeVisible();
  await expect.poll(() => stack.evaluate((element) => element.getBoundingClientRect().height)).toBe(homeStackHeight);
  await page.waitForTimeout(320);
  await page.getByRole("button", { name: "Back to projects" }).click();
  await expect(stack).toHaveAttribute("data-depth", "1");
  await expect(page.getByRole("heading", { name: "Projects", exact: true })).toBeVisible();

  await page.getByRole("button", { name: "Activity" }).click();
  const activity = page.getByTestId("activity-scroll");
  await activity.evaluate((element) => {
    element.scrollTop = 360;
    element.dispatchEvent(new Event("scroll"));
  });
  await expect.poll(() => activity.evaluate((element) => element.scrollTop)).toBeGreaterThanOrEqual(359);
  await page.waitForTimeout(50);
  await expect.poll(() => page.evaluate(() => sessionStorage.getItem("pwa-ui:scroll:demo:activity"))).toBe("360");
  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.evaluate(() => sessionStorage.getItem("pwa-ui:scroll:demo:activity"))).resolves.toBe("360");
  await page.getByRole("button", { name: "Activity" }).click();
  await expect.poll(() => activity.evaluate((element) => element.scrollTop)).toBeGreaterThanOrEqual(359);
  await expect.poll(() => activity.evaluate((element) => element.scrollTop)).toBeLessThanOrEqual(361);

  await page.getByRole("button", { name: "Home" }).click();
  await page.getByRole("button", { name: "New project" }).click();
  const dialog = page.getByRole("dialog", { name: "New project" });
  await expect(dialog).toBeVisible();
  const noteTitle = page.getByRole("textbox", { name: "Name" });
  await noteTitle.fill("Paint the shed");
  await expect(noteTitle).toBeFocused();
  const sheetFooter = page.locator('[data-slot="bottom-sheet-footer"]');
  // Base UI rewrites this variable on the viewport as it measures the keyboard, so set it inside.
  await dialog.evaluate((element) => element.style.setProperty("--drawer-keyboard-inset", "320px"));
  await expect.poll(() => sheetFooter.evaluate((element) => Number.parseFloat(getComputedStyle(element).paddingBottom))).toBeLessThan(32);
  await expect.poll(() => sheetFooter.evaluate((element) => Number.parseFloat(getComputedStyle(element).bottom))).toBe(320);
  await expect.poll(() => sheetFooter.evaluate((element) => element.getBoundingClientRect().height)).toBeLessThan(96);
  await expect(dialog.locator('[data-slot="keyboard-avoiding-view"]')).toHaveCount(0);
  await expect(page.getByRole("button", { name: "Cancel" })).toHaveCSS("border-top-width", "1px");
  await dialog.evaluate((element) => element.style.removeProperty("--drawer-keyboard-inset"));
  await page.getByRole("button", { name: "Create" }).click();
  await expect(dialog).toBeHidden();
  await expect(page.getByRole("button", { name: /Paint the shed/ })).toBeVisible();

  await context.setOffline(true);
  await expect(page.getByText("You’re offline. Everything here still works.")).toBeVisible();
  await context.setOffline(false);
  await expect(page.getByText("You’re offline. Everything here still works.")).toBeHidden();
});

test("project screens and settings use the remaining components", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/test-fixtures/field-notes");
  await page.addStyleTag({ content: "nextjs-portal { display: none; }" });
  await page.getByRole("button", { name: /Lisbon trip/ }).click();

  const note = page.getByRole("textbox", { name: "Add a note" });
  await note.fill("Pack an umbrella.");
  await note.press("Enter");
  await expect(page.getByRole("listitem").filter({ hasText: "Pack an umbrella." })).toBeVisible();
  await expect(note).toHaveValue("");

  await page.getByRole("button", { name: "Project actions" }).click();
  await page.getByRole("button", { name: "Mark as done" }).click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await page.getByRole("button", { name: "Project actions" }).click();
  await expect(page.getByRole("button", { name: "Reopen project" })).toBeVisible();
  await page.getByRole("button", { name: "Delete project" }).click();
  await expect(page.locator('[data-slot="stack-navigator"]')).toHaveAttribute("data-depth", "1");
  await expect(page.getByRole("button", { name: /Lisbon trip/ })).toHaveCount(0);

  await page.getByRole("button", { name: "Settings" }).click();
  await expect(page.locator('[data-slot="install-prompt"]')).toBeVisible();
  await page.getByRole("button", { name: "Check for updates" }).click();
  await page.getByRole("button", { name: "Update now" }).click();
  await expect(page.locator('[data-slot="update-prompt"]')).toHaveCount(0);
});

test("keeps showcase navigation functional with reduced motion", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/test-fixtures/field-notes");

  await page.getByRole("button", { name: /Kitchen remodel/ }).click();
  const stack = page.locator('[data-slot="stack-navigator"]');
  await expect(stack).toHaveAttribute("data-transition-mode", "reduced");
  await expect(page.locator('[data-view-key="kitchen"]')).toBeFocused();
  await page.waitForTimeout(30);
  await page.getByRole("button", { name: "Back to projects" }).click();
  await expect(stack).toHaveAttribute("data-depth", "1");
});

for (const { name, path, trigger } of [
  { name: "BottomSheet", path: "/components/bottom-sheet", trigger: '[data-slot="bottom-sheet-trigger"]' },
  { name: "ActionSheet", path: "/components/action-sheet", trigger: '[data-slot="bottom-sheet-trigger"]' },
]) {
  test(`${name} slides away from where a closing swipe is released`, async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto(path);
    await page.locator(trigger).first().click();
    const sheet = page.getByRole("dialog");
    await expect(sheet).toBeVisible();
    // Wait for the open position itself: the opening animation may not have started yet.
    await expect.poll(async () => {
      const opened = await sheet.boundingBox();
      return opened ? Math.round(opened.y + opened.height) : 0;
    }).toBe(844);
    const box = await sheet.boundingBox();
    if (!box) throw new Error("The sheet is not visible.");

    const distance = box.height * 0.6;
    await page.mouse.move(195, box.y + 10);
    await page.mouse.down();
    await page.mouse.move(195, box.y + 10 + distance, { steps: 10 });
    await expect.poll(async () => (await sheet.boundingBox())?.y ?? 0).toBeGreaterThan(box.y + distance / 2);
    const released = (await sheet.boundingBox())?.y ?? 0;
    // Read the transition as soon as the release is handled. A fast swipe slides for well under
    // 100ms, so a slow machine can finish it before drawing a frame or firing transition events.
    await sheet.evaluate((element) => {
      window.addEventListener("pointerup", () => {
        const slide = element.getAnimations().find((animation) => (animation as CSSTransition).transitionProperty === "transform");
        if (!slide) return;
        slide.pause();
        const top = (time: number) => {
          slide.currentTime = time;
          return element.getBoundingClientRect().top;
        };
        const duration = Number(slide.effect?.getComputedTiming().duration);
        (window as unknown as { slide: object }).slide = { start: top(0), middle: top(duration / 2), end: top(duration - 0.01), duration };
        slide.currentTime = 0;
        slide.play();
      }, { once: true });
    });
    await page.mouse.up();
    await expect(sheet).toBeHidden();
    const slide = await page.evaluate(() => (window as unknown as { slide?: { start: number; middle: number; end: number; duration: number } }).slide);
    if (!slide) throw new Error("The sheet closed without sliding.");
    expect(slide.duration).toBeGreaterThan(0);
    expect(Math.abs(slide.start - released)).toBeLessThan(5);
    expect(slide.middle).toBeGreaterThan(released + 5);
    expect(slide.end).toBeGreaterThan(slide.middle);
  });
}
