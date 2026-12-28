import { expect, test } from "@playwright/test";

test("menu supports both placements, keyboard selection and focus restoration", async ({ page }) => {
  await page.goto("/components/menu");
  // The linked demo opens its own menu and takes focus while the panel slides in.
  await expect(page.frameLocator("iframe").locator('[data-slot="menu-content"]')).toBeVisible();
  await page.locator(".pd-panel").evaluate((panel) => Promise.all(panel.getAnimations().map(({ finished }) => finished)));
  const trigger = page.getByRole("button", { name: "Dropdown", exact: true });
  await trigger.evaluate((element) => element.scrollIntoView({ block: "center", behavior: "instant" }));
  await trigger.press("ArrowDown");
  const popup = page.getByRole("menu", { name: "Project actions" });
  await expect(popup).toHaveAttribute("data-side", "bottom");
  await expect(popup.getByRole("menuitem", { name: "Share" })).toBeFocused();
  await page.keyboard.press("ArrowDown");
  await expect(popup.getByRole("menuitem", { name: "Download" })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page.getByText("Download selected")).toBeVisible();
  await expect(trigger).toBeFocused();
  await page.getByRole("button", { name: "Dropup", exact: true }).click();
  await expect(popup).toHaveAttribute("data-side", "top");
  await page.keyboard.press("Escape");
  await expect(popup).toBeHidden();

  // With no room below, the same dropdown should flip.
  await trigger.evaluate((element) => element.scrollIntoView({ block: "end", behavior: "instant" }));
  await trigger.press("Enter");
  await expect(popup).toHaveAttribute("data-side", "top");
});

test("adaptive menu reuses actions in a narrow viewport", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 800 });
  await page.goto("/components/menu");
  // The server renders a menu until the client evaluates the viewport query.
  const trigger = page.getByRole("button", { name: "Adaptive" });
  await expect(trigger).toHaveAttribute("aria-haspopup", "dialog");
  await trigger.click();
  const sheet = page.getByRole("dialog", { name: "Project actions" });
  await sheet.getByRole("button", { name: "Share" }).click();
  await expect(sheet).toBeHidden();
  await expect(page.getByText("Share selected")).toBeVisible();
});

test("toasts stack, run actions and dismiss individually", async ({ page }) => {
  await page.goto("/components/toast");
  const toast = page.locator('[data-slot="toast"]');
  await page.getByRole("button", { name: "Warning", exact: true }).click();
  await page.getByRole("button", { name: "Success", exact: true }).click();
  await expect(toast).toHaveCount(2);
  await page.getByRole("button", { name: "Undo" }).click();
  await expect(toast.filter({ hasText: "Note restored" })).toBeVisible();
  await expect(toast.filter({ hasText: "Note archived" })).toHaveCount(0);
  await toast.filter({ hasText: "Low storage" }).getByRole("button", { name: "Dismiss notification" }).click();
  await expect(toast).toHaveCount(1);
  await expect(toast).toHaveCount(0, { timeout: 8000 });
});

test("a horizontal swipe dismisses a notification before its timeout", async ({ page }) => {
  await page.goto("/components/toast");
  await page.getByRole("button", { name: "Error", exact: true }).click();
  const toast = page.locator('[data-slot="toast"]');
  await expect(toast).toBeVisible();
  const box = await toast.boundingBox();
  if (!box) throw new Error("Missing toast bounds");
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + 50, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 220, y, { steps: 8 });
  await page.mouse.up();
  await expect(toast).toHaveCount(0, { timeout: 2000 });
});
