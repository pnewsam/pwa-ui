import { expect, test } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

const phone = 'iframe[title="PWA UI demo app"]';
/** In small groups, so that slow machines stay within the time limit. */
const inPhone = [
  ["AppShell", "PullToRefresh", "StackNavigator"],
  ["Menu", "Toast"],
  ["SideMenu", "BottomSheet", "ActionSheet"],
  ["List", "NavigationBar", "TabBar"],
  ["KeyboardAvoidingView", "InstallPrompt", "UpdatePrompt"],
];

test.describe("desktop", () => {
  test.use({ viewport: { width: 1440, height: 900 }, isMobile: false, hasTouch: false });

  test.beforeEach(async ({ page }) => {
    await page.goto("/#money");
    await expect(page.frameLocator(phone).locator('[data-slot="tab-bar"]')).toBeVisible();
  });

  test("hovering names a component, and its popup opens the details", async ({ page }) => {
    await page.getByRole("switch", { name: "Show details on hover" }).click();
    const app = page.frameLocator(phone);
    // Repeat until the page has hydrated and is listening.
    await expect(async () => {
      await app.getByRole("button", { name: "Activity" }).hover();
      await expect(page.locator(".pd-popup h2")).toHaveText("TabBar", { timeout: 500 });
      await app.getByRole("button", { name: "Home" }).hover();
    }).toPass();
    // The popup survives the trip out of the phone.
    await page.getByRole("button", { name: "View details" }).click();
    await expect(page.getByRole("complementary", { name: "TabBar" })).toBeVisible();
    await expect(page).toHaveURL(/#tab-bar$/);

    await page.keyboard.press("Escape");
    await expect(page.locator(".pd-panel")).toHaveCount(0);
  });

  test("hovering a containing component outlines it without moving the popup", async ({ page }) => {
    await page.getByRole("switch", { name: "Show details on hover" }).click();
    const app = page.frameLocator(phone);
    const popup = page.locator(".pd-popup");
    const outlineHeight = () => page.locator(".pd-outline").evaluate((outline) => outline.getBoundingClientRect().height);
    await expect(async () => {
      await app.getByRole("button", { name: "Activity" }).hover();
      await expect(popup.locator("h2")).toHaveText("TabBar", { timeout: 500 });
    }).toPass();
    await expect(popup).toHaveCSS("opacity", "1");
    const before = await popup.boundingBox();
    expect(await outlineHeight()).toBeLessThan(100);

    await popup.getByRole("button", { name: "AppShell" }).hover();
    await expect.poll(outlineHeight).toBeGreaterThan(700);
    expect((await popup.boundingBox())?.y).toBeCloseTo(before?.y ?? 0, 0);

    await popup.getByRole("button", { name: "AppShell" }).click();
    await expect(page.getByRole("complementary", { name: "AppShell" })).toBeVisible();
    // With the panel open, the popup is only a name.
    await expect(popup).toHaveText("AppShell");
  });

  test("the popup never covers the title", async ({ page }) => {
    await page.getByRole("switch", { name: "Show details on hover" }).click();
    await page.setViewportSize({ width: 1100, height: 720 });
    const popup = page.locator(".pd-popup");
    const clearance = async () => {
      const title = await page.locator(".pd-title").boundingBox();
      return ((await popup.boundingBox())?.y ?? 0) - ((title?.y ?? 0) + (title?.height ?? 0));
    };
    await expect(async () => {
      await page.frameLocator(phone).getByText("Money", { exact: true }).hover();
      await expect(popup.locator("h2")).toHaveText("NavigationBar", { timeout: 500 });
    }).toPass();
    expect(await clearance()).toBeGreaterThan(0);
    await page.getByRole("button", { name: "View details" }).click();
    await expect(popup).toHaveText("NavigationBar");
    await expect.poll(clearance).toBeGreaterThan(0);
  });

  test("hovering explains nothing until the switch is on", async ({ page }) => {
    const app = page.frameLocator(phone);
    const popup = page.locator(".pd-popup[data-visible]");
    const toggle = page.getByRole("switch", { name: "Show details on hover" });
    await expect(toggle).not.toBeChecked();
    await app.getByRole("button", { name: "Activity" }).hover();
    await page.waitForTimeout(400);
    await expect(popup).toHaveCount(0);

    await toggle.click();
    await expect(toggle).toBeChecked();
    await app.getByRole("button", { name: "Activity" }).hover();
    await expect(popup.locator("h2")).toHaveText("TabBar");
    await toggle.click();
    await expect(popup).toHaveCount(0);

    // Choosing from the list still points at a component, until the app is used.
    await page.getByRole("button", { name: "Components", exact: true }).click();
    await page.locator(".pd-panel").getByRole("button", { name: /^TabBar/ }).click();
    await expect(popup.locator("h2")).toHaveText("TabBar");
    await app.getByRole("button", { name: "Activity" }).click();
    await expect(popup).toHaveCount(0);
  });

  test("clicking still uses the app", async ({ page }) => {
    const app = page.frameLocator(phone);
    await app.getByRole("button", { name: "Activity" }).click();
    await expect(app.getByRole("heading", { name: "Activity", level: 1 })).toBeVisible();
    await expect(page.locator(".pd-panel")).toHaveCount(0);
  });

  test("choosing a component from the list brings it up in the phone", async ({ page }) => {
    const app = page.frameLocator(phone);
    await page.getByRole("button", { name: "Components", exact: true }).click();
    await page.getByRole("button", { name: /^BottomSheet/ }).click();
    await expect(app.locator('[data-slot="bottom-sheet-content"]')).toBeVisible();
    await expect(page.locator(".pd-popup h2")).toHaveText("BottomSheet");

    // An open sheet must give way to the next component.
    await page.getByRole("button", { name: "All components" }).click();
    await page.getByRole("button", { name: /^StackNavigator/ }).click();
    await expect(app.locator('[data-slot="bottom-sheet-content"]')).toHaveCount(0);
    await expect(app.getByRole("button", { name: "Back to payments" })).toBeVisible();
    await expect(page.locator(".pd-popup h2")).toHaveText("StackNavigator");
  });

  test("the list offers every component with something to show", async ({ page }) => {
    await page.getByRole("button", { name: "Components", exact: true }).click();
    await expect(page.locator(".pd-panel section").first().getByRole("listitem")).toHaveCount(inPhone.flat().length);
  });

  for (const names of inPhone) {
    test(`${names.join(", ")} can each be brought up from the list`, async ({ page }) => {
      await page.getByRole("button", { name: "Components", exact: true }).click();
      for (const name of names) {
        await page.locator(".pd-panel").getByRole("button", { name: new RegExp(`^${name}`) }).click();
        await expect(page.locator(".pd-popup[data-visible] h2")).toHaveText(name);
        await expect(page.locator(".pd-outline")).toHaveCSS("opacity", "1");
        await page.getByRole("button", { name: "All components" }).click();
      }
    });
  }

  test("tabbing through the app names each component, and i opens its details", async ({ page, browserName }) => {
    test.skip(browserName === "webkit", "Safari does not move focus to buttons with Tab by default.");
    await page.getByRole("switch", { name: "Show details on hover" }).click();
    const app = page.frameLocator(phone);
    await expect(async () => {
      await app.getByRole("button", { name: "Home" }).focus();
      await page.keyboard.press("Tab");
      await expect(page.locator(".pd-popup[data-visible] h2")).toHaveText("TabBar", { timeout: 500 });
    }).toPass();
    await page.keyboard.press("i");
    await expect(page.getByRole("complementary", { name: "TabBar" })).toBeVisible();
  });

  test("links in the app open the panel or another example, not a page inside the phone", async ({ page }) => {
    const app = page.frameLocator(phone);
    await app.getByRole("button", { name: "Account" }).click();
    await app.getByRole("link", { name: "Documentation" }).click();
    await expect(page.getByRole("complementary", { name: "Components" })).toBeVisible();
    await expect(app.locator('[data-slot="tab-bar"]')).toBeVisible();

    await app.getByRole("link", { name: "Social" }).click();
    await expect(page.getByRole("radio", { name: "Social" })).toBeChecked();
    await expect(app.getByRole("button", { name: "New post" })).toBeVisible();
  });

  test("the switcher changes the app, and the address remembers it", async ({ page }) => {
    const app = page.frameLocator(phone);
    await page.getByRole("radio", { name: "Social" }).check();
    await expect(app.getByRole("button", { name: "New post" })).toBeVisible();
    await expect(page).toHaveURL(/#social$/);
    await page.reload();
    await expect(app.getByRole("button", { name: "New post" })).toBeVisible();
    await expect(page.getByRole("radio", { name: "Social" })).toBeChecked();
    await page.getByRole("radio", { name: "AI chat" }).check();
    await expect(app.getByRole("textbox", { name: "Message" })).toBeVisible();
    await expect(page).toHaveURL(/\/$/);
  });

  test("choosing an app before the page is ready still opens it", async ({ page }) => {
    await page.goto("about:blank");
    // Hold the scripts back, as a slow connection would, until the choice is made.
    let release = () => {};
    const held = new Promise<void>((resolve) => { release = resolve; });
    await page.route("**/*.js*", async (route) => {
      if (route.request().frame() === page.mainFrame()) await held;
      await route.continue();
    });
    await page.goto("/", { waitUntil: "commit" });
    await page.getByRole("radio", { name: "Social" }).check();
    release();
    await expect(page.frameLocator(phone).getByRole("button", { name: "New post" })).toBeVisible();
    await expect(page.getByRole("radio", { name: "Social" })).toBeChecked();
  });

  test("the back button leaves the page rather than going back through apps", async ({ page }) => {
    await page.goto("/demo");
    await page.goto("/");
    const app = page.frameLocator(phone);
    await expect(app.getByRole("textbox", { name: "Message" })).toBeVisible();
    await expect(async () => {
      await page.getByRole("radio", { name: "Money" }).check();
      await expect(app.getByTestId("balance")).toBeVisible({ timeout: 2000 });
    }).toPass();
    await page.goBack();
    await expect(page).toHaveURL(/\/demo$/);
  });

  test("a component opens the app that shows it", async ({ page }) => {
    await page.getByRole("button", { name: "Components", exact: true }).click();
    await page.locator(".pd-panel").getByRole("button", { name: /^SideMenu/ }).click();
    await expect(page.getByRole("radio", { name: "AI chat" })).toBeChecked();
    await expect(page.locator(".pd-popup[data-visible] h2")).toHaveText("SideMenu");
    await expect(page).toHaveURL(/#side-menu$/);
  });

  test("a link to a component opens its details", async ({ page }) => {
    const errors: string[] = [];
    page.on("console", (message) => { if (message.type() === "error") errors.push(message.text()); });
    await page.goto("/#side-menu");
    await page.reload();
    await expect(page.getByRole("complementary", { name: "SideMenu" })).toBeVisible();
    await expect(page.frameLocator(phone).locator('[data-slot="side-menu-content"]')).toBeVisible();
    // Reaching into the demo before React is ready shows up as a hydration error.
    expect(errors.filter((text) => text.includes("hydrat"))).toEqual([]);
  });

  test("links to the earlier preview address still open the component", async ({ page }) => {
    await page.goto("/preview#tab-bar");
    await expect(page).toHaveURL(/^[^#]*[^/]\/#tab-bar$/);
    await expect(page.getByRole("complementary", { name: "TabBar" })).toBeVisible();
  });

  test("the written docs are one click away", async ({ page }) => {
    await page.getByRole("link", { name: "Docs", exact: true }).click();
    await expect(page).toHaveURL(/#introduction$/);
    await expect(page.getByRole("heading", { name: "Introduction" })).toBeVisible();
    await page.getByRole("link", { name: "Styles", exact: true }).click();
    await expect(page.getByRole("complementary", { name: "Styles" })).toBeVisible();
    await page.getByRole("button", { name: "Close panel" }).click();
    await expect(page).toHaveURL(/#money$/);
    await expect(page.locator(phone)).toBeVisible();
  });

  for (const [slug, name] of [["toast", "Toast"], ["menu", "Menu"], ["keyboard-avoiding-view", "KeyboardAvoidingView"], ["action-sheet", "ActionSheet"], ["side-menu", "SideMenu"], ["update-prompt", "UpdatePrompt"]]) {
    test(`a direct link points at ${name}, and keeps pointing at it`, async ({ page }) => {
      await page.goto("about:blank");
      await page.goto(`/#${slug}`);
      await expect(page.locator(".pd-popup[data-visible] h2")).toHaveText(name);
      // Focus that the app moves by itself must not change the choice afterwards.
      await page.waitForTimeout(400);
      await expect(page.locator(".pd-popup[data-visible] h2")).toHaveText(name);
    });
  }

  test("the page and panel have no detectable accessibility violations", async ({ page }) => {
    for (const name of ["Install", "Components"]) {
      await page.getByRole("button", { name, exact: true }).click();
      await expect(page.locator(".pd-panel")).toBeVisible();
      await page.locator(".pd-panel").evaluate((panel) => Promise.all(panel.getAnimations().map(({ finished }) => finished)));
      // The demo inside the phone has its own accessibility test.
      const results = await new AxeBuilder({ page }).exclude("iframe").analyze();
      expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
      await page.getByRole("button", { name: "Close panel" }).click();
    }
  });
});

test("a small screen shows the app without a phone frame", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await page.getByText("Social", { exact: true }).click();
  await expect(page.frameLocator(phone).getByRole("button", { name: "New post" })).toBeVisible();
  const box = await page.locator(phone).boundingBox();
  expect(box?.width).toBe(390);
  expect(await page.evaluate(() => document.documentElement.scrollWidth)).toBeLessThanOrEqual(390);
  await page.getByRole("button", { name: "Components", exact: true }).click();
  await expect(page.getByRole("complementary", { name: "Components" })).toBeVisible();
});
