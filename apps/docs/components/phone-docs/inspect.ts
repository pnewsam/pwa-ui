import { componentDocs } from "@/lib/component-docs";
import { hookDocs } from "@/lib/hook-docs";
import type { DemoAppId } from "@/lib/demo-apps";

export type Doc = (typeof componentDocs)[number] | (typeof hookDocs)[number];

export type Part = { slug: string; element: Element };

export type Target = Part & {
  /** Components that contain this one, nearest first. */
  parents: Part[];
};

const slugs: string[] = componentDocs.map(({ slug }) => slug);
/** Slots whose name does not start with their component's slug. */
const slotAliases: Record<string, string> = { "stack-view": "stack-navigator", "stack-swipe-scrim": "stack-navigator" };

export function getDoc(slug: string): Doc | undefined {
  return [...componentDocs, ...hookDocs].find((doc) => doc.slug === slug);
}

function slugForSlot(slot: string) {
  // The SideMenu root wraps the whole app, so only its visible parts count as SideMenu.
  if (slot === "side-menu") return undefined;
  return slotAliases[slot] ?? slugs.find((slug) => slot === slug || slot.startsWith(`${slug}-`));
}

function slugForElement(element: Element) {
  const slot = element.getAttribute("data-slot") ?? "";
  const slug = slugForSlot(slot);
  // ActionSheet is made of BottomSheet parts. While one is open, those parts belong to it.
  const isActionSheet = slug === "bottom-sheet" && slot !== "bottom-sheet-trigger" && element.ownerDocument.querySelector('[data-slot="action-sheet-content"]');
  return isActionSheet ? "action-sheet" : slug;
}

function outlineFor(element: Element, slug: string) {
  if (slug === "menu" || slug === "side-menu" || slug === "bottom-sheet" || slug === "action-sheet") {
    const content = `[data-slot="${slug}-content"]`;
    // A backdrop fills the screen, so outline the sheet or menu in front of it.
    const covers = /-(backdrop|viewport)$/.test(element.getAttribute("data-slot") ?? "");
    return element.closest(content) ?? (covers ? element.ownerDocument.querySelector(content) : null) ?? element;
  }
  return element.closest(`[data-slot="${slug}"]`) ?? element;
}

export function findTarget(start: Element | null): Target | null {
  const found: Part[] = [];
  for (let element = start?.closest("[data-slot]"); element; element = element.parentElement?.closest("[data-slot]")) {
    const slug = slugForElement(element);
    if (slug && !found.some((item) => item.slug === slug)) found.push({ slug, element });
  }
  const [nearest, ...parents] = found.map(({ slug, element }) => ({ slug, element: outlineFor(element, slug) }));
  return nearest ? { ...nearest, parents } : null;
}

export function findTargetAt(document: Document, x: number, y: number) {
  // The menu's invisible swipe strip sits over the app; look at what is under it.
  const element = document.elementsFromPoint(x, y).find((item) => item.getAttribute("data-slot") !== "side-menu-swipe-area");
  return findTarget(element ?? null);
}

type Step = { click: string } | { tab: string } | { button: string };
type Route = { app: DemoAppId; steps: Step[]; show: string };

const slot = (name: string) => `[data-slot="${name}"]`;
const openPayment: Step = { click: `${slot("list")} button` };
const openPost: Step = { click: 'button[aria-label^="Comments"]' };

/** Where each component appears, best example first, and how to bring it on screen there. */
const routes: Record<string, Route[]> = {
  "app-shell": [{ app: "chat", steps: [], show: slot("app-shell") }, { app: "money", steps: [], show: slot("app-shell") }, { app: "social", steps: [], show: slot("app-shell") }],
  "navigation-bar": [{ app: "chat", steps: [], show: slot("navigation-bar") }, { app: "money", steps: [], show: slot("navigation-bar") }, { app: "social", steps: [], show: slot("navigation-bar") }],
  "side-menu": [{ app: "chat", steps: [{ click: 'button[aria-label="Open menu"]' }], show: slot("side-menu-content") }],
  "keyboard-avoiding-view": [
    { app: "chat", steps: [], show: slot("keyboard-avoiding-view") },
    { app: "social", steps: [{ tab: "Home" }, openPost], show: slot("keyboard-avoiding-view") },
  ],
  "bottom-sheet": [
    { app: "money", steps: [{ tab: "Home" }, { button: "Send" }], show: slot("bottom-sheet-content") },
    { app: "social", steps: [{ tab: "Home" }, { click: 'button[aria-label="New post"]' }], show: slot("bottom-sheet-content") },
    { app: "chat", steps: [{ click: 'button[aria-label$="change answer length"]' }], show: slot("bottom-sheet-content") },
  ],
  "action-sheet": [
    { app: "social", steps: [{ tab: "Home" }, { click: '[data-slot="menu-trigger"][aria-haspopup="dialog"]' }], show: slot("action-sheet-content") },
  ],
  menu: [
    { app: "money", steps: [{ tab: "Activity" }, { click: slot("menu-trigger") }], show: slot("menu-content") },
    { app: "chat", steps: [{ click: slot("menu-trigger") }], show: slot("menu-content") },
  ],
  toast: [
    { app: "money", steps: [{ tab: "Home" }], show: slot("toast") },
  ],
  list: [{ app: "money", steps: [{ tab: "Home" }], show: slot("list") }, { app: "social", steps: [{ tab: "Alerts" }], show: slot("list") }],
  "tab-bar": [{ app: "money", steps: [], show: slot("tab-bar") }, { app: "social", steps: [{ tab: "Home" }], show: slot("tab-bar") }],
  "stack-navigator": [
    { app: "money", steps: [{ tab: "Home" }, openPayment], show: slot("stack-navigator") },
    { app: "social", steps: [{ tab: "Home" }, openPost], show: slot("stack-navigator") },
  ],
  "pull-to-refresh": [{ app: "social", steps: [{ tab: "Home" }], show: slot("pull-to-refresh") }, { app: "money", steps: [{ tab: "Home" }], show: slot("pull-to-refresh") }],
  "install-prompt": [{ app: "money", steps: [{ tab: "Account" }], show: slot("install-prompt") }],
  "update-prompt": [{ app: "money", steps: [{ tab: "Account" }, { button: "Check for updates" }], show: slot("update-prompt") }],
};

/** Components that sit part-way down a screen, so they may need scrolling to. */
const inScrollingContent = new Set(["install-prompt", "list"]);

export function isInDemo(slug: string) {
  return slug in routes;
}

/** The app to show a component in: the one already open if it has it, or else the best example. */
export function findAppFor(slug: string, current: DemoAppId) {
  const found = routes[slug];
  return found?.find(({ app }) => app === current)?.app ?? found?.[0].app;
}

const overlay = '[data-slot="menu-content"], [data-slot="side-menu-content"], [data-slot="bottom-sheet-content"], [data-slot="action-sheet-content"]';

function findControl(document: Document, step: Step) {
  if ("click" in step) return document.querySelector<HTMLElement>(step.click);
  const [selector, text] = "tab" in step ? ['[data-slot="tab-bar-item"]', step.tab] : ["button", step.button];
  return [...document.querySelectorAll<HTMLElement>(selector)].find((item) => item.textContent?.includes(text));
}

async function waitFor<T>(find: () => T | null | undefined, signal: AbortSignal) {
  const until = performance.now() + 5000;
  while (!signal.aborted && performance.now() < until) {
    const value = find();
    if (value) return value;
    await new Promise((resolve) => setTimeout(resolve, 40));
  }
  return null;
}

/** Drives the demo to the screen that shows a component. Returns null if it could not get there. */
export async function revealInDemo(document: Document, app: DemoAppId, slug: string, signal: AbortSignal): Promise<Target | null> {
  const route = routes[slug]?.find((item) => item.app === app);
  if (!route) return null;

  // The demo marks its root once it is interactive; clicks before that would be lost.
  if (!await waitFor(() => document.documentElement.hasAttribute("data-pwa-app-root"), signal)) return null;

  const alreadyOpen = route.show.endsWith('-content"]') && document.querySelector(route.show) !== null;
  if (!alreadyOpen && document.querySelector(overlay)) {
    const Keyboard = document.defaultView?.KeyboardEvent ?? KeyboardEvent;
    (document.activeElement ?? document.body).dispatchEvent(new Keyboard("keydown", { key: "Escape", bubbles: true, cancelable: true }));
    await waitFor(() => !document.querySelector(overlay), signal);
  }

  if (!alreadyOpen) {
    // A post covers the tabs with its comment box, so leave it first.
    if (route.steps.some((step) => "tab" in step) && !document.querySelector(slot("tab-bar"))) {
      document.querySelector<HTMLElement>(slot("navigation-bar-back-button"))?.click();
      await waitFor(() => document.querySelector(slot("tab-bar")), signal);
    }
    for (const step of route.steps) {
      const control = await waitFor(() => findControl(document, step), signal);
      if (!control || signal.aborted) return null;
      control.click();
      // Let the demo render the new screen before looking for the next control.
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
  }

  // Preview a notification without changing the sample balance.
  if (slug === "toast" && !signal.aborted && document.defaultView) {
    document.dispatchEvent(new document.defaultView.Event("demo:preview-toast"));
  }
  const element = await waitFor(() => document.querySelector(route.show), signal);
  if (element && inScrollingContent.has(slug)) element.scrollIntoView({ block: "center" });
  return element && !signal.aborted ? { slug, element, parents: findTarget(element)?.parents ?? [] } : null;
}
