import { componentDocs } from "@/lib/component-docs";
import { hookDocs } from "@/lib/hook-docs";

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
  if (slug === "side-menu" || slug === "bottom-sheet" || slug === "action-sheet") {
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

const openFirstProject: Step = { click: '[data-slot="list"] button' };

/** How to bring each component on screen in the demo, and what to point at. */
const routes: Record<string, { steps: Step[]; show: string }> = {
  "app-shell": { steps: [], show: '[data-slot="app-shell"]' },
  "pull-to-refresh": { steps: [{ tab: "Home" }], show: '[data-slot="pull-to-refresh"]' },
  "stack-navigator": { steps: [{ tab: "Home" }, openFirstProject], show: '[data-slot="stack-navigator"]' },
  list: { steps: [{ tab: "Home" }], show: '[data-slot="list"]' },
  "side-menu": { steps: [{ tab: "Home" }, { click: 'button[aria-label="Open menu"]' }], show: '[data-slot="side-menu-content"]' },
  "bottom-sheet": { steps: [{ tab: "Home" }, { click: 'button[aria-label="New project"]' }], show: '[data-slot="bottom-sheet-content"]' },
  "action-sheet": { steps: [{ tab: "Home" }, openFirstProject, { click: 'button[aria-label="Project actions"]' }], show: '[data-slot="action-sheet-content"]' },
  "navigation-bar": { steps: [], show: '[data-slot="navigation-bar"]' },
  "tab-bar": { steps: [], show: '[data-slot="tab-bar"]' },
  "keyboard-avoiding-view": { steps: [{ tab: "Home" }, openFirstProject], show: '[data-slot="keyboard-avoiding-view"]' },
  "install-prompt": { steps: [{ tab: "Settings" }], show: '[data-slot="install-prompt"]' },
  "update-prompt": { steps: [{ tab: "Settings" }, { button: "Check for updates" }], show: '[data-slot="update-prompt"]' },
};

/** Components that sit part-way down a screen, so they may need scrolling to. */
const inScrollingContent = new Set(["keyboard-avoiding-view", "install-prompt"]);

export function isInDemo(slug: string) {
  return slug in routes;
}

const overlay = '[data-slot="side-menu-content"], [data-slot="bottom-sheet-content"], [data-slot="action-sheet-content"]';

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
export async function revealInDemo(document: Document, slug: string, signal: AbortSignal): Promise<Target | null> {
  const route = routes[slug];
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
    for (const step of route.steps) {
      const control = await waitFor(() => findControl(document, step), signal);
      if (!control || signal.aborted) return null;
      control.click();
      // Let the demo render the new screen before looking for the next control.
      await new Promise((resolve) => setTimeout(resolve, 80));
    }
  }

  const element = await waitFor(() => document.querySelector(route.show), signal);
  if (element && inScrollingContent.has(slug)) element.scrollIntoView({ block: "center" });
  return element && !signal.aborted ? { slug, element, parents: findTarget(element)?.parents ?? [] } : null;
}
