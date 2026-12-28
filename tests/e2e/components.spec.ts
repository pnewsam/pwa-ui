import { expect, test } from "@playwright/test";
import type { Locator } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.beforeEach(async ({ page }) => {
  page.on("pageerror", (error) => console.error(`PAGE ERROR: ${error.message}`));
  page.on("console", (message) => {
    if (message.type() === "error") console.error(`BROWSER ERROR: ${message.text()}`);
  });
});

async function dispatchSwipe(stack: Locator, ratio: number, options: { cancel?: boolean; vertical?: boolean; settleVelocity?: boolean } = {}) {
  const box = await stack.boundingBox();
  if (!box) throw new Error("StackNavigator is not visible.");
  const pointerId = 41;
  const startX = box.x + 4;
  const startY = box.y + Math.min(180, box.height / 2);
  const endX = options.vertical ? startX + 3 : startX + box.width * ratio;
  const endY = options.vertical ? startY + 120 : startY + 3;
  const init = { pointerId, pointerType: "touch", isPrimary: true, button: 0, buttons: 1 };

  await stack.dispatchEvent("pointerdown", { ...init, clientX: startX, clientY: startY });
  await stack.dispatchEvent("pointermove", { ...init, clientX: endX, clientY: endY });
  if (options.settleVelocity) {
    await new Promise((resolve) => setTimeout(resolve, 80));
    await stack.dispatchEvent("pointermove", { ...init, clientX: endX, clientY: endY });
  }
  await stack.dispatchEvent(options.cancel ? "pointercancel" : "pointerup", { ...init, buttons: 0, clientX: endX, clientY: endY });
}

test("renders the component and hook index inside the demo", async ({ page }) => {
  await page.goto("/components");
  await expect(page).toHaveURL(/\/#components$/);
  const panel = page.getByRole("complementary", { name: "Components" });
  await expect(panel.getByRole("link", { name: "App layout" })).toBeVisible();
  for (const name of ["PWAProvider", "AppShell", "BottomSheet", "ActionSheet", "NavigationBar", "TabBar", "SideMenu", "List", "KeyboardAvoidingView", "InstallPrompt", "UpdatePrompt", "useNetworkStatus", "useScrollRestoration"]) {
    await expect(panel.getByRole("button", { name: new RegExp("^" + name) })).toBeVisible();
  }
});

test("keeps application chrome anchored while AppShell.Main scrolls", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/test-fixtures/app-shell");

  await expect(page.locator("html")).toHaveAttribute("data-pwa-app-root", "");

  const mount = page.getByTestId("app-mount");
  const main = page.getByTestId("app-scroll-region");
  const tabBar = page.getByRole("navigation", { name: "Primary" });

  const containment = await page.evaluate(() => {
    const mountElement = document.querySelector<HTMLElement>("[data-pwa-app-mount]");
    return {
      htmlOverflow: getComputedStyle(document.documentElement).overflow,
      bodyOverflow: getComputedStyle(document.body).overflow,
      mountOverflow: mountElement ? getComputedStyle(mountElement).overflow : null,
    };
  });

  expect(containment).toEqual({ htmlOverflow: "hidden", bodyOverflow: "hidden", mountOverflow: "hidden" });
  await expect(mount).toHaveCSS("height", "844px");

  const initialTabBarBox = await tabBar.boundingBox();
  expect(initialTabBarBox).not.toBeNull();

  const scrollState = await main.evaluate((element) => {
    element.scrollTop = 500;
    return { clientHeight: element.clientHeight, scrollHeight: element.scrollHeight, scrollTop: element.scrollTop };
  });

  expect(scrollState.scrollHeight).toBeGreaterThan(scrollState.clientHeight);
  expect(scrollState.scrollTop).toBeGreaterThan(0);
  expect(await page.evaluate(() => window.scrollY)).toBe(0);

  const finalTabBarBox = await tabBar.boundingBox();
  expect(finalTabBarBox?.y).toBe(initialTabBarBox?.y);
});

test("clips every phone example to its simulated device corners", async ({ page }) => {
  for (const path of ["/components/app-shell", "/components/stack-navigator", "/components/navigation-bar", "/components/tab-bar", "/components/keyboard-avoiding-view"]) {
    await page.goto(path);

    const frame = page.locator(".demo-phone");
    const viewport = frame.locator(".demo-phone-viewport");

    await expect(frame).toHaveCSS("border-radius", "25px");
    await expect(viewport).toHaveCSS("border-radius", "24px");
    await expect(viewport).toHaveCSS("overflow", "hidden");
  }
});

// One test per page, so that slow machines stay within the time limit.
for (const path of ["/", "/introduction", "/demo", "/demo/money", "/demo/social", "/test-fixtures/field-notes", "/guides/app-layout", "/components/tab-bar", "/hooks/use-network-status", "/resources/browser-support"]) {
  test(`${path} has no automatically detectable accessibility violations`, async ({ page }) => {
    await expect(async () => {
      await page.goto(path);
      if (/^\/(introduction|guides|components|hooks|resources)/.test(path)) {
        expect(new URL(page.url()).hash).toBe("#" + path.split("/").pop());
        await expect(page.locator(".pd-panel article, .pd-panel .example-panel")).toBeVisible();
      } else {
        expect(new URL(page.url()).pathname).toBe(path);
      }
    }).toPass();
    await page.locator(".pd-panel").evaluateAll((panels) => Promise.all(panels.flatMap((panel) => panel.getAnimations().map(({ finished }) => finished))));
    const results = await new AxeBuilder({ page }).analyze();
    expect(results.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map((node) => node.target) }))).toEqual([]);
  });
}

test("an open sheet has no automatically detectable accessibility violations", async ({ page }) => {
  await page.goto("/components/bottom-sheet");
  const dialog = page.getByRole("dialog", { name: "Choose a workspace" });
  // Repeat until the page has hydrated and the button responds.
  await expect(async () => {
    if (!await dialog.isVisible()) await page.getByRole("button", { name: "Open bottom sheet" }).click({ timeout: 1000 });
    await expect(dialog).toBeVisible({ timeout: 1000 });
  }).toPass();
  const results = await new AxeBuilder({ page }).include('[role="dialog"]').analyze();
  expect(results.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map((node) => node.target) }))).toEqual([]);
});

test("documents installable hook usage and source", async ({ page }) => {
  await page.goto("/hooks/use-network-status");
  await expect(page.getByRole("heading", { name: "useNetworkStatus", exact: true })).toBeVisible();
  await expect(page.locator("#installation").getByText("pnpm dlx shadcn@latest add https://pwaui.com/r/use-network-status.json")).toBeVisible();

  await page.getByText("Source", { exact: true }).click();
  await expect(page.locator(".pd-panel").getByRole("button", { name: "Copy hooks/use-network-status.ts" })).toBeVisible();
});

test("documents the priority-one install prompt composition", async ({ page }) => {
  await page.goto("/components/install-prompt");
  await expect(page.getByRole("heading", { name: "InstallPrompt", exact: true })).toBeVisible();
  await expect(page.getByRole("region", { name: "Install Field Notes" })).toBeVisible();
  await page.getByRole("button", { name: "Install", exact: true }).click();
  await expect(page.getByText("Install action selected.")).toBeVisible();

  const installation = page.locator(".pd-panel");
  await installation.getByText("Source", { exact: true }).click();
  await installation.getByRole("button", { name: "hooks/use-install-prompt.ts", exact: true }).click();
  await expect(installation.getByRole("button", { name: "Copy hooks/use-install-prompt.ts" })).toBeVisible();
});

test("offers the manual install path only where the browser has no install prompt", async ({ page }) => {
  await page.goto("/test-fixtures/install-prompt");

  const onIOS = await page.evaluate(() => /iPad|iPhone|iPod/.test(navigator.userAgent));
  const promptType = page.getByTestId("prompt-type");
  const manualPrompt = page.getByRole("region", { name: "Install Field Notes" });

  if (!onIOS) {
    await expect(promptType).not.toHaveText("ios-manual");
    await expect(page.getByRole("list")).toHaveCount(0);
    return;
  }

  await expect(promptType).toHaveText("ios-manual");
  await expect(manualPrompt).toHaveAttribute("data-mode", "manual");
  await expect(manualPrompt.getByRole("listitem")).toHaveCount(3);
  await expect(manualPrompt.getByRole("button")).toHaveCount(0);

  const results = await new AxeBuilder({ page }).include('[data-slot="install-prompt"]').analyze();
  expect(results.violations.map(({ id, impact, nodes }) => ({ id, impact, targets: nodes.map((node) => node.target) }))).toEqual([]);
});

test("arms pull-to-refresh at the top and refreshes exactly once", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/test-fixtures/pull-to-refresh");
  const region = page.getByTestId("pull-region");
  await page.getByTestId("hydration-ready").click();
  await expect(region).toHaveAttribute("data-ready", "true");

  await region.dispatchEvent("pointerdown", { pointerId: 1, pointerType: "touch", clientX: 30, clientY: 40 });
  await region.dispatchEvent("pointermove", { pointerId: 1, pointerType: "touch", clientX: 30, clientY: 210 });
  await expect(region).toHaveAttribute("data-state", "armed");
  await region.dispatchEvent("pointerup", { pointerId: 1, pointerType: "touch", clientX: 30, clientY: 210 });

  await expect(region).toHaveAttribute("data-state", "refreshing");
  await expect(region.locator('[data-slot="pull-to-refresh-indicator"] [aria-hidden="true"]')).toHaveCSS("animation-name", "none");
  await expect(page.getByTestId("refresh-count")).toHaveText("Refreshes: 1");
  await expect(region).toHaveAttribute("data-state", "idle");

  await region.evaluate((element) => { element.scrollTop = 80; });
  await region.dispatchEvent("pointerdown", { pointerId: 2, pointerType: "touch", clientX: 30, clientY: 40 });
  await region.dispatchEvent("pointermove", { pointerId: 2, pointerType: "touch", clientX: 30, clientY: 210 });
  await region.dispatchEvent("pointerup", { pointerId: 2, pointerType: "touch", clientX: 30, clientY: 210 });
  await expect(page.getByTestId("refresh-count")).toHaveText("Refreshes: 1");
});

test("restores each tab's scroll position", async ({ page }) => {
  await page.goto("/test-fixtures/scroll-restoration");
  const scroller = page.getByTestId("tab-scroller");

  await page.getByRole("button", { name: "Saved" }).click();
  await page.getByRole("button", { name: "Feed" }).click();

  await scroller.evaluate((element) => {
    element.scrollTop = 240;
    element.dispatchEvent(new Event("scroll"));
  });
  await page.getByRole("button", { name: "Saved" }).click();
  await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBe(0);

  await scroller.evaluate((element) => {
    element.scrollTop = 128;
    element.dispatchEvent(new Event("scroll"));
  });
  await page.getByRole("button", { name: "Feed" }).click();
  await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBeGreaterThanOrEqual(239);
  await expect.poll(() => scroller.evaluate((element) => element.scrollTop)).toBeLessThanOrEqual(241);
});

test("preserves covered stack state, scroll, inertness, and focus", async ({ page }) => {
  await page.goto("/test-fixtures/stack-navigator");
  const listView = page.locator('[data-view-key="projects"]');
  const trigger = page.getByRole("button", { name: "Open project" });

  await page.getByRole("textbox", { name: "Project draft" }).fill("Preserved draft");
  await listView.evaluate((element) => { element.scrollTop = 180; });
  await trigger.click();

  const detailView = page.locator('[data-view-key="project-detail"]');
  await expect(detailView).not.toHaveAttribute("data-entering", "");
  await expect(listView).toHaveAttribute("inert", "");
  await expect(listView).toHaveAttribute("aria-hidden", "true");
  await expect(page.getByRole("button", { name: "Back to projects" })).toBeFocused();

  await page.getByRole("button", { name: "Back to projects" }).click();
  await expect(listView).not.toHaveAttribute("inert", "");
  await expect(page.getByRole("textbox", { name: "Project draft" })).toHaveValue("Preserved draft");
  await expect.poll(() => listView.evaluate((element) => element.scrollTop)).toBe(180);
  await expect(trigger).toBeFocused();
});

test("moves stack focus independently of throttled animation frames", async ({ page }) => {
  await page.addInitScript(() => {
    window.requestAnimationFrame = (callback) => window.setTimeout(() => callback(performance.now()), 400);
    window.cancelAnimationFrame = (handle) => window.clearTimeout(handle);
  });
  await page.goto("/test-fixtures/stack-navigator");

  const trigger = page.getByRole("button", { name: "Open project" });
  await trigger.click();
  await expect(page.getByRole("button", { name: "Back to projects" })).toBeFocused();

  await page.getByRole("button", { name: "Back to projects" }).click();
  await expect(trigger).toBeFocused();
});

test("uses interruptible live-view transitions when the platform exposes View Transitions", async ({ page }) => {
  await page.addInitScript(() => {
    Reflect.set(window, "__pwaViewTransitionCalls", 0);
    Object.defineProperty(document, "startViewTransition", {
      configurable: true,
      value: () => {
        Reflect.set(window, "__pwaViewTransitionCalls", Number(Reflect.get(window, "__pwaViewTransitionCalls")) + 1);
        throw new Error("StackNavigator must not capture document snapshots.");
      },
    });
  });
  await page.goto("/test-fixtures/stack-navigator");
  const stack = page.locator('[data-slot="stack-navigator"]');
  const list = page.locator('[data-view-key="projects"]');
  await page.getByRole("button", { name: "Open project" }).click();

  await expect(stack).toHaveAttribute("data-transition-mode", "css");
  await expect(list).toHaveAttribute("data-under", "");
  await expect(list).toHaveAttribute("inert", "");
  await expect.poll(() => list.evaluate((element) => getComputedStyle(element).visibility)).toBe("visible");
  expect(await page.evaluate(() => Reflect.get(window, "__pwaViewTransitionCalls"))).toBe(0);
  const detail = page.locator('[data-view-key="project-detail"]');
  await expect.poll(() => detail.evaluate((element) => element.getAnimations().length)).toBeGreaterThan(0);
  await expect.poll(() => list.evaluate((element) => element.getAnimations().length)).toBeGreaterThan(0);
  await expect(page.getByRole("button", { name: "Back to projects" })).toBeFocused();
  await expect(stack).not.toHaveAttribute("data-transitioning", "");
  await expect(list).not.toHaveAttribute("data-under", "");
  await expect.poll(() => list.evaluate((element) => getComputedStyle(element).visibility)).toBe("hidden");
});

test("settles consecutive live-view stack transitions without carrying state forward", async ({ page }) => {
  await page.goto("/test-fixtures/stack-navigator");

  const stack = page.locator('[data-slot="stack-navigator"]');
  for (let cycle = 0; cycle < 3; cycle += 1) {
    await page.getByRole("button", { name: "Open project" }).click();
    await expect(stack).not.toHaveAttribute("data-transitioning", "");
    await page.getByRole("button", { name: "Back to projects" }).click();
    await expect(stack).not.toHaveAttribute("data-transitioning", "");
  }

  await expect(page.locator('[data-view-key="project-detail"]')).not.toBeAttached();
});

test("uses the same live-view transition without the View Transitions API", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(document, "startViewTransition", { configurable: true, value: undefined });
  });
  await page.goto("/test-fixtures/stack-navigator");
  await page.getByRole("button", { name: "Open project" }).click();

  const stack = page.locator('[data-slot="stack-navigator"]');
  const detail = page.locator('[data-view-key="project-detail"]');
  await expect(stack).toHaveAttribute("data-transition-mode", "css");
  await expect(detail).not.toHaveAttribute("data-entering", "");
  await expect(page.getByRole("button", { name: "Back to projects" })).toBeFocused();
});

test("reverses an in-flight stack push without waiting for its animation", async ({ page }) => {
  await page.goto("/test-fixtures/stack-navigator");

  const stack = page.locator('[data-slot="stack-navigator"]');
  const list = page.locator('[data-view-key="projects"]');
  await page.getByRole("button", { name: "Open project" }).click();
  await expect(stack).toHaveAttribute("data-transitioning", "");
  await page.getByRole("button", { name: "Back to projects" }).dispatchEvent("click");

  await expect(stack).not.toHaveAttribute("data-transitioning", "");
  await expect(list).not.toHaveAttribute("inert", "");
  await expect(page.locator('[data-view-key="project-detail"]')).not.toBeAttached();
  await expect(page.getByRole("button", { name: "Open project" })).toBeFocused();
});

test("removes stack motion when reduced motion is requested", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/test-fixtures/stack-navigator");
  await page.getByRole("button", { name: "Open project" }).click();

  const stack = page.locator('[data-slot="stack-navigator"]');
  const detail = page.locator('[data-view-key="project-detail"]');
  await expect(stack).toHaveAttribute("data-transition-mode", "reduced");
  await expect.poll(() => detail.evaluate((element) => Number.parseFloat(getComputedStyle(element).transitionDuration))).toBeLessThanOrEqual(0.001);
  await expect(page.getByRole("button", { name: "Back to projects" })).toBeFocused();
});

test("tracks an edge swipe without rerendering and pops after the distance threshold", async ({ page }) => {
  await page.goto("/test-fixtures/stack-navigator");
  const stack = page.locator('[data-slot="stack-navigator"]');
  await page.getByRole("button", { name: "Open project" }).click();
  await expect(page.getByRole("button", { name: "Back to projects" })).toBeFocused();
  await page.waitForTimeout(320);

  const box = await stack.boundingBox();
  if (!box) throw new Error("StackNavigator is not visible.");
  const pointer = { pointerId: 51, pointerType: "touch", isPrimary: true, button: 0, buttons: 1 };
  await stack.dispatchEvent("pointerdown", { ...pointer, clientX: box.x + 4, clientY: box.y + 160 });
  await stack.dispatchEvent("pointermove", { ...pointer, clientX: box.x + box.width * 0.3, clientY: box.y + 162 });
  await expect(stack).toHaveAttribute("data-back-gesture-state", "tracking");
  await expect.poll(() => stack.evaluate((element) => Number.parseFloat(getComputedStyle(element).getPropertyValue("--pwa-stack-swipe-progress")))).toBeGreaterThan(0.2);
  await stack.dispatchEvent("pointermove", { ...pointer, clientX: box.x + box.width * 0.68, clientY: box.y + 163 });
  await stack.dispatchEvent("pointerup", { ...pointer, buttons: 0, clientX: box.x + box.width * 0.68, clientY: box.y + 163 });

  await expect(page.locator('[data-view-key="project-detail"]')).not.toBeAttached();
  await expect(stack).toHaveAttribute("data-depth", "1");
});

test("springs back below the swipe threshold and cancels safely", async ({ page }) => {
  await page.goto("/test-fixtures/stack-navigator");
  const stack = page.locator('[data-slot="stack-navigator"]');
  await page.getByRole("button", { name: "Open project" }).click();
  await page.waitForTimeout(320);

  await dispatchSwipe(stack, 0.3, { settleVelocity: true });

  await expect(page.locator('[data-view-key="project-detail"]')).toBeAttached();
  await expect(stack).toHaveAttribute("data-back-gesture-state", "idle");
  await expect.poll(() => stack.evaluate((element) => element.style.getPropertyValue("--pwa-stack-swipe-progress"))).toBe("0");

  await dispatchSwipe(stack, 0.65, { cancel: true });
  await expect(page.locator('[data-view-key="project-detail"]')).toBeAttached();
  await expect(stack).toHaveAttribute("data-back-gesture-state", "idle");
});

test("keeps edge swipes inert during live-view transitions", async ({ page }) => {
  await page.goto("/test-fixtures/stack-navigator");
  const stack = page.locator('[data-slot="stack-navigator"]');
  const detail = page.locator('[data-view-key="project-detail"]');

  await page.getByRole("button", { name: "Open project" }).click();
  await expect(stack).toHaveAttribute("data-transitioning", "");
  await dispatchSwipe(stack, 0.7);
  await expect(detail).toBeAttached();
  await expect(stack).toHaveAttribute("data-back-gesture-state", "idle");

  await page.waitForTimeout(320);
  await dispatchSwipe(stack, 0.7);
  await expect(detail).not.toBeAttached();
  await expect(stack).toHaveAttribute("data-depth", "1");
});

test("settles an edge swipe without animation when reduced motion is requested", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/test-fixtures/stack-navigator");
  const stack = page.locator('[data-slot="stack-navigator"]');
  const detail = page.locator('[data-view-key="project-detail"]');

  await page.getByRole("button", { name: "Open project" }).click();
  await expect(stack).toHaveAttribute("data-transition-mode", "reduced");
  await expect(stack).not.toHaveAttribute("data-transitioning", "");
  await dispatchSwipe(stack, 0.7);

  await expect(detail).not.toBeAttached();
  await expect(stack).toHaveAttribute("data-back-gesture-state", "idle");
  await expect(stack).toHaveAttribute("data-depth", "1");
});

test("does not capture vertical intent, root depth, or an explicitly disabled gesture", async ({ page }) => {
  await page.goto("/test-fixtures/stack-navigator");
  const stack = page.locator('[data-slot="stack-navigator"]');

  await dispatchSwipe(stack, 0.7);
  await expect(stack).toHaveAttribute("data-depth", "1");

  await page.getByRole("button", { name: "Open project" }).click();
  await page.waitForTimeout(320);
  const detail = page.locator('[data-view-key="project-detail"]');
  await detail.evaluate((element) => { element.scrollTop = 80; });
  await dispatchSwipe(stack, 0, { vertical: true });
  await expect(stack).toHaveAttribute("data-back-gesture-state", "idle");
  await expect.poll(() => detail.evaluate((element) => element.scrollTop)).toBe(80);

  await page.getByRole("button", { name: "Gesture on" }).click();
  await expect(page.getByRole("button", { name: "Gesture off" })).toBeVisible();
  await expect(stack).toHaveAttribute("data-back-gesture-enabled", "false");
  await dispatchSwipe(stack, 0.7);
  await expect(detail).toBeAttached();
  await expect(stack).toHaveAttribute("data-back-gesture-state", "idle");
});

test("documents the controlled stack and NavigationBar composition", async ({ page }) => {
  await page.goto("/components/stack-navigator");
  await expect(page.getByRole("heading", { name: "StackNavigator", exact: true })).toBeVisible();
  await expect(page.locator("#installation").getByText("pnpm dlx shadcn@latest add https://pwaui.com/r/stack-navigator.json")).toBeVisible();
  await page.getByText("Good to know", { exact: true }).click();
  await expect(page.getByText("backGesture defaults to auto", { exact: false })).toBeVisible();

  const preview = page.locator(".example-preview");
  await preview.getByRole("button", { name: "Native feel layer" }).click();
  await expect(preview.getByRole("button", { name: "Back to projects" })).toBeFocused();
  await page.waitForTimeout(320);
  await preview.getByRole("button", { name: "Back to projects" }).click();
  await expect(preview.getByText("Projects", { exact: true })).toBeVisible();

  await expect(async () => {
    await page.goto("/guides/app-layout#stacked-navigation");
    expect(new URL(page.url()).hash).toBe("#app-layout");
  }).toPass();
  await expect(page.getByRole("heading", { name: "Stacked navigation" })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Edge-swipe back policy" })).toBeVisible();
  await expect(page.getByText("Parallel-route slots preserve their active subpage during soft navigation", { exact: false })).toBeVisible();
});

test("opens and dismisses the keyboard-aware bottom sheet", async ({ page }) => {
  await page.goto("/components/bottom-sheet");
  await expect(page.getByRole("heading", { name: "BottomSheet", exact: true })).toBeVisible();
  await expect(page.getByRole("heading", { name: "Usage" })).toBeVisible();
  await expect(page.locator("#installation").getByText("pnpm dlx shadcn@latest add https://pwaui.com/r/bottom-sheet.json")).toBeVisible();
  await page.getByRole("button", { name: "Open bottom sheet" }).click();
  await expect(page.getByRole("dialog", { name: "Choose a workspace" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog", { name: "Choose a workspace" })).toBeHidden();
});

test("uses an accessible action sheet", async ({ page }) => {
  await page.goto("/components/action-sheet");
  await page.getByRole("button", { name: "Open actions" }).click();
  await expect(page.getByRole("dialog", { name: "Project actions" })).toBeVisible();
  await page.getByRole("button", { name: "Cancel" }).click();
  await expect(page.getByRole("dialog", { name: "Project actions" })).toBeHidden();
});

test("shows copyable usage alongside each live example", async ({ page }) => {
  await page.goto("/components/tab-bar");
  await page.getByRole("button", { name: "Code", exact: true }).click();
  await expect(page.locator("#preview").getByText('import Link from "next/link"')).toBeVisible();
  await expect(page.locator("#preview").getByText('import { Home, Search, User } from "lucide-react"')).toBeVisible();
  await expect(page.locator("#preview").getByText('render={<Link href="/" />}')).toBeVisible();
  await expect(page.locator("#preview .token.keyword").filter({ hasText: "import" }).first()).toBeVisible();
  await expect(page.getByRole("button", { name: "Copy code" }).first()).toBeVisible();
});

test("publishes router-composable navigation source", async ({ page }) => {
  await page.goto("/components/navigation-bar");
  await expect(page.locator("#usage").getByText('render={<Link href="/settings" />}')).toBeVisible();

  const installation = page.locator(".pd-panel");
  await installation.getByText("Source", { exact: true }).click();
  await expect(installation.getByText('import { useRender } from "@base-ui/react/use-render";')).toBeVisible();
});

test("shows every copy-pasteable source file in a registry item", async ({ page }) => {
  await page.goto("/components/action-sheet");
  const installation = page.locator(".pd-panel");
  await installation.getByText("Source", { exact: true }).click();
  const sourceToolbar = installation.locator(".component-source-panel .code-block-toolbar");
  await expect(sourceToolbar).toHaveCount(1);
  await expect(sourceToolbar.locator(".code-block-path")).toHaveCount(0);
  await expect(installation.getByRole("button", { name: "components/ui/action-sheet.tsx", exact: true })).toBeVisible();
  await expect(installation.getByRole("button", { name: "Copy components/ui/action-sheet.tsx" })).toBeVisible();

  await installation.getByRole("button", { name: "components/ui/bottom-sheet.tsx", exact: true }).click();
  await expect(installation.getByText("export type BottomSheetProps = Drawer.Root.Props;")).toBeVisible();
  await expect(installation.getByRole("button", { name: "Copy components/ui/bottom-sheet.tsx" })).toBeVisible();
});

test("legacy resource links open the corresponding guide in the home panel", async ({ page }) => {
  await page.goto("/resources/device-qa");
  await expect(page.getByRole("complementary", { name: "Device QA" })).toBeVisible();
  await page.getByRole("link", { name: "Registry source" }).click();
  await expect(page).toHaveURL(/\/#registry$/);
  await expect(page.getByRole("link", { name: /Registry index/ })).toHaveAttribute("href", "/r/registry.json");
  await expect(page.locator("iframe")).toBeAttached();
});

test("all guides fit the mobile panel and keep the same demo mounted", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/#components");
  const panel = page.locator(".pd-panel-body");
  const phone = await page.locator("iframe").elementHandle();
  for (const title of ["Introduction", "App layout", "Styles", "Browser support", "Platform limitations", "Accessibility", "Device QA", "Registry source", "Release status"]) {
    await panel.locator(".pd-links").getByRole("link", { name: title, exact: true }).click();
    await expect(page.getByRole("complementary", { name: title, exact: true })).toBeVisible();
    await expect(panel.locator("article")).toBeVisible();
    expect(await panel.evaluate((element) => element.scrollWidth - element.clientWidth)).toBe(0);
  }
  expect(await phone.evaluate((frame) => frame.isConnected)).toBe(true);
});
