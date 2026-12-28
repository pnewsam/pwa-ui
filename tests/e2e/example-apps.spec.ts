import { expect, test } from "@playwright/test";
import type { Page } from "@playwright/test";
import AxeBuilder from "@axe-core/playwright";

test.use({ viewport: { width: 390, height: 844 } });

/** Opens an app and waits until it responds, which it marks on the page. */
async function open(page: Page, path: string) {
  await page.goto(path);
  await expect(page.locator("html")).toHaveAttribute("data-demo-app", /.+/);
  await page.addStyleTag({ content: "nextjs-portal { display: none; }" });
}

async function expectAccessible(page: Page) {
  const results = await new AxeBuilder({ page }).exclude("[data-base-ui-focus-guard]").analyze();
  expect(results.violations.map(({ id, nodes }) => ({ id, targets: nodes.map((node) => node.target) }))).toEqual([]);
}

test.describe("AI chat keyboard", () => {
  test.use({ viewport: { width: 393, height: 852 }, reducedMotion: "reduce" });

  test("chat follows the visible viewport and preserves the reader’s position", async ({ page }) => {
    await open(page, "/demo");
    await page.addStyleTag({ content: ":root { --pwa-safe-bottom: 34px; }" });
    const input = page.getByRole("textbox", { name: "Message" });
    const messages = page.getByTestId("chat-scroll");
    const composer = page.locator("form").filter({ has: input });
    const bottom = () => composer.evaluate((form) => form.getBoundingClientRect().bottom);
    const distance = () => messages.evaluate((view) => view.scrollHeight - view.clientHeight - view.scrollTop);
    // A real iOS keyboard can pan the visual viewport without resizing the layout.
    async function viewport(height: number, offsetTop: number, event: "resize" | "scroll") {
      await page.evaluate(({ height, offsetTop, event }) => {
        const visual = window.visualViewport!;
        Object.defineProperties(visual, {
          height: { configurable: true, value: height },
          offsetTop: { configurable: true, value: offsetTop },
        });
        visual.dispatchEvent(new Event(event));
      }, { height, offsetTop, event });
    }

    const resting = 852 - 34; // The safe area already provides enough clearance.
    const keyboardGap = 4;
    await expect.poll(bottom).toBeCloseTo(resting, 0);
    await input.fill("Three days in Lisbon");
    await input.press("Enter");
    await expect.poll(distance).toBeLessThan(2);
    await viewport(500, 0, "resize");
    await expect.poll(bottom).toBeCloseTo(500 - keyboardGap, 0);
    await expect.poll(distance).toBeLessThan(2);
    await viewport(500, 94, "scroll");
    await expect.poll(bottom).toBeCloseTo(594 - keyboardGap, 0);
    await expect.poll(() => messages.evaluate((view) => view.getBoundingClientRect().top)).toBe(94);
    await input.fill("one\ntwo\nthree");
    await expect.poll(distance).toBeLessThan(2);
    await messages.evaluate((view) => { view.scrollTop = 100; });
    await expect.poll(distance).toBeGreaterThan(100);
    await viewport(416, 40, "resize");
    await expect.poll(bottom).toBeCloseTo(456 - keyboardGap, 0);
    await expect.poll(() => messages.evaluate((view) => view.scrollTop)).toBe(100);
    await input.blur();
    // Focus may leave before the keyboard finishes dismissing.
    await viewport(620, 0, "resize");
    await expect.poll(bottom).toBeCloseTo(620 - keyboardGap, 0);
    await viewport(852, 0, "resize");
    await expect.poll(bottom).toBeCloseTo(resting, 0);
    await expect.poll(() => messages.evaluate((view) => view.scrollTop)).toBe(100);

    await messages.evaluate((view) => {
      return new Promise<void>((resolve) => {
        view.addEventListener("scroll", () => resolve(), { once: true });
        view.scrollTop = view.scrollHeight;
      });
    });
    await input.focus();
    await viewport(480, 72, "resize");
    await expect.poll(bottom).toBeCloseTo(552 - keyboardGap, 0);
    await expect.poll(distance).toBeLessThan(2);
  });
});

test.describe("AI chat", () => {
  test.beforeEach(({ page }) => open(page, "/demo"));

  test("a question gets a reply that arrives gradually and stays in view", async ({ page }) => {
    await page.getByRole("button", { name: "New chat" }).click();
    await expectAccessible(page);
    await page.getByRole("button", { name: "Three days in Lisbon" }).click();
    const reply = page.getByTestId("reply");
    await expect(page.getByRole("button", { name: "Stop" })).toBeVisible();
    const early = (await reply.innerText()).length;
    await expect(reply).toContainText("most of them slope.");
    expect((await reply.innerText()).length).toBeGreaterThan(early);
    await expect(page.getByRole("button", { name: "Send", exact: true })).toBeVisible();
    await expect(reply.getByRole("button", { name: "Reply actions" })).toBeInViewport();

    // The chat is named after its first question.
    await page.getByRole("button", { name: "Open menu" }).click();
    await expect(page.getByRole("dialog", { name: "Menu" }).getByRole("button", { name: "Three days in Lisbon" })).toHaveCount(2);
  });

  test("a reply can be stopped, and tried again", async ({ page }) => {
    await page.getByRole("textbox", { name: "Message" }).fill("Tell me a story");
    await page.getByRole("textbox", { name: "Message" }).press("Enter");
    const reply = page.getByTestId("reply").last();
    await expect(reply).toContainText("I can’t really");
    await page.getByRole("button", { name: "Stop" }).click();
    await expect(reply.getByRole("button", { name: "Try again" })).toBeVisible();
    await expect(reply).not.toContainText("prepared questions");
    await reply.getByRole("button", { name: "Try again" }).click();
    await expect(page.getByTestId("reply").last()).toContainText("prepared questions");
  });

  test("copying a reply from the menu confirms success", async ({ page }) => {
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", {
      value: { writeText: async (text: string) => { document.body.dataset.copied = text; } },
    }));
    await page.getByRole("button", { name: "Reply actions" }).click();
    await page.getByRole("menuitem", { name: "Copy" }).click();
    await expect(page.locator("body")).toHaveAttribute("data-copied", /Toss hot pasta/);
    await expect(page.locator('[data-slot="toast"]')).toContainText("Reply copied");
  });

  test("copy failures explain how to copy manually", async ({ page }) => {
    await page.evaluate(() => Object.defineProperty(navigator, "clipboard", { value: undefined }));
    await page.getByRole("button", { name: "Copy reply" }).click();
    await expect(page.locator('[data-slot="toast"]')).toContainText("Couldn’t copy reply");
  });

  test("a reply can be shortened, and answers kept brief", async ({ page }) => {
    await page.getByRole("button", { name: "Reply actions" }).click();
    await page.getByRole("menuitem", { name: "Make it shorter" }).click();
    await expect(page.getByTestId("reply")).toContainText("Wednesday: spinach and feta omelette");
    await expect(page.getByTestId("reply")).not.toContainText("Toss hot pasta");

    await page.getByRole("button", { name: /change answer length/ }).click();
    // SideMenu wraps this app, and the page must still dim behind the sheet.
    await expect(page.locator('[data-slot="bottom-sheet-backdrop"]')).toHaveCSS("opacity", "1");
    await page.getByRole("radio", { name: /^Brief/ }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
    await expect(page.getByRole("button", { name: /Assistant Brief/ })).toBeVisible();
  });

  test("an older chat opens from the menu", async ({ page }) => {
    await page.getByRole("button", { name: "Open menu" }).click();
    await page.getByRole("searchbox", { name: "Search chats" }).fill("clos");
    await expect(page.getByRole("button", { name: "Easy dinners" })).toHaveCount(0);
    await page.getByRole("button", { name: "Closures in JavaScript" }).click();
    await expect(page.getByText("let count = 0")).toBeVisible();
  });
});

test.describe("Money", () => {
  test.beforeEach(({ page }) => open(page, "/demo/money"));

  test("the activity menu filters payments by direction", async ({ page }) => {
    await page.getByRole("button", { name: "Activity" }).click();
    const filter = page.getByRole("button", { name: /Filter payments/ });
    await filter.click();
    await page.getByRole("menuitem", { name: "Incoming" }).click();
    await expect(page.getByText("Paycheck")).toBeVisible();
    await expect(page.getByText("Corner Coffee")).toHaveCount(0);
    await filter.click();
    await page.getByRole("menuitem", { name: "Outgoing" }).click();
    await expect(page.getByText("Paycheck")).toHaveCount(0);
    await expect(page.getByText("Corner Coffee")).toBeVisible();
  });

  test("sending money updates the balance and the list", async ({ page }) => {
    await expect(page.getByTestId("balance")).toHaveText("$4,218.60");
    await page.getByRole("button", { name: "Send", exact: true }).click();
    const amount = page.getByRole("textbox", { name: "Amount in dollars" });
    await page.getByRole("radio", { name: "Priya" }).check();
    await amount.fill("9999");
    await expect(page.getByRole("alert").filter({ hasText: "more than" })).toBeVisible();
    await expect(page.getByRole("button", { name: /^Send \$/ })).toBeDisabled();
    await amount.fill("18.60");
    await expectAccessible(page);
    await page.getByRole("button", { name: "Send $18.60 to Priya" }).click();
    await expect(page.getByRole("dialog", { name: "Send money" })).toBeHidden();
    await expect(page.getByTestId("balance")).toHaveText("$4,200.00");
    await expect(page.locator('[data-slot="toast"]').filter({ hasText: "$18.60 sent to Priya" })).toBeVisible();

    await page.getByRole("button", { name: /^Priya/ }).click();
    await expect(page.getByRole("heading", { name: "Priya", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Back to payments" }).click();
    await page.getByRole("button", { name: "Activity" }).click();
    await expect(page.getByRole("heading", { name: "Thursday" })).toBeVisible();
  });

  test("the account screen restyles the app and offers updates", async ({ page }) => {
    await page.getByRole("button", { name: "Account" }).click();
    await expectAccessible(page);
    await page.getByRole("radio", { name: "Classic" }).check();
    await expect(page.locator("html")).not.toHaveAttribute("data-pwa-style");
    await page.getByRole("button", { name: "Check for updates" }).click();
    await page.getByRole("button", { name: "Update now" }).click();
    await expect(page.locator('[data-slot="update-prompt"]')).toHaveCount(0);
  });
});

test.describe("Social", () => {
  test.beforeEach(({ page }) => open(page, "/demo/social"));

  test("posts can be written, liked, and commented on", async ({ page }) => {
    await page.getByRole("button", { name: "New post" }).click();
    await page.getByRole("textbox", { name: "Post text" }).fill("Hello from the train.");
    await page.getByRole("button", { name: "Post", exact: true }).click();
    const mine = page.getByRole("article", { name: "Post by You" });
    await expect(mine).toContainText("Hello from the train.");
    await mine.getByRole("button", { name: "Like, 0" }).click();
    await expect(mine.getByRole("button", { name: "Like, 1" })).toHaveAttribute("aria-pressed", "true");

    await mine.getByRole("button", { name: "Comments, 0" }).click();
    const box = page.getByRole("textbox", { name: "Add a comment" });
    await box.fill("Window seat, too.");
    await box.press("Enter");
    await expect(page.getByRole("listitem").filter({ hasText: "Window seat, too." })).toBeVisible();
    await expect(page.locator('[data-slot="tab-bar"]')).toHaveCount(0);
    await expectAccessible(page);
    await page.getByRole("button", { name: "Back", exact: true }).click();
    await expect(page.locator('[data-slot="tab-bar"]')).toBeVisible();
  });

  test("a wide screen opens a post menu and Undo restores the hidden post", async ({ page }) => {
    await page.setViewportSize({ width: 1120, height: 900 });
    const more = page.getByRole("button", { name: "More for Theo Lind’s post" });
    await expect(more).toHaveAttribute("aria-haspopup", "menu");
    await more.click();
    await page.getByRole("menuitem", { name: "Hide post" }).click();
    await expect(more).toHaveCount(0);
    const toast = page.locator('[data-slot="toast"]');
    await expect(toast).toContainText("Post hidden");
    const frame = await page.getByTestId("demo-frame").boundingBox();
    const bounds = await toast.boundingBox();
    expect(bounds && frame && bounds.y + bounds.height < frame.y + frame.height).toBe(true);
    await toast.getByRole("button", { name: "Undo" }).click();
    await expect(more).toBeVisible();
  });

  test("posts can be saved and hidden, and alerts are marked as seen", async ({ page }) => {
    await page.getByRole("button", { name: "More for Theo Lind’s post" }).click();
    await page.getByRole("button", { name: "Save post" }).click();
    await expect(page.locator('[data-slot="toast"]')).toContainText("Post saved");
    await expect(page.getByRole("dialog", { name: "Post by Theo Lind" })).toBeHidden();
    await page.getByRole("button", { name: "More for Noor Haddad’s post" }).click();
    await page.getByRole("button", { name: "Hide post" }).click();
    await expect(page.getByRole("article", { name: "Post by Noor Haddad" })).toHaveCount(0);

    await page.getByRole("button", { name: "Alerts, 3 new" }).click();
    await expect(page.getByRole("button", { name: "Alerts", exact: true })).toBeVisible();
    await page.getByRole("button", { name: "Profile" }).click();
    await expect(page.getByRole("article", { name: "Post by Theo Lind" })).toBeVisible();
    await expectAccessible(page);
  });
});
