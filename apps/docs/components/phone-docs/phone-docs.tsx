"use client";

import * as React from "react";
import { BatteryFull, BookOpen, ChevronRight, Code2, Download, LayoutGrid, Signal, Wifi } from "lucide-react";

import { demoApps, getDemoAppByPath, type DemoAppId } from "@/lib/demo-apps";
import { DocsPanel, guides, type PanelView } from "./docs-panel";
import { findAppFor, findTarget, findTargetAt, getDoc, revealInDemo, type Part, type Target } from "./inspect";
import { draw, measure, mix, type Box } from "./outline";

/** The popup changes when the pointer rests, so crossing the phone to reach it does not swap it. */
const restDelay = 90;
const leaveDelay = 900;
const glideDuration = 260;
/** Sheets and menus start off screen, so wait for them to slide in before giving up. */
const arrivalTime = 800;
const desktop = "(min-width: 1100px)";

function viewFromHash(): PanelView | null {
  const id = window.location.hash.slice(1);
  if (id === "components") return { kind: "list" };
  // "installation" was a section of the previous homepage.
  if (id === "install" || id === "installation") return { kind: "install" };
  if (guides.some(({ slug }) => slug === id)) return { kind: "guide", slug: id };
  return getDoc(id) ? { kind: "doc", slug: id } : null;
}

function pathFor(app: DemoAppId) {
  return demoApps.find(({ id }) => id === app)?.path ?? demoApps[0].path;
}

function appFromHash() {
  return demoApps.find(({ id }) => id === window.location.hash.slice(1))?.id;
}

function hashFor(view: PanelView | null, app: DemoAppId) {
  if (!view) return app === demoApps[0].id ? window.location.pathname : `#${app}`;
  return "slug" in view ? `#${view.slug}` : view.kind === "list" ? "#components" : "#install";
}

export function PhoneDocs() {
  const frameRef = React.useRef<HTMLIFrameElement>(null);
  const outlineRef = React.useRef<HTMLDivElement>(null);
  const popupRef = React.useRef<HTMLDivElement>(null);
  const openerRef = React.useRef<HTMLElement | null>(null);
  const timerRef = React.useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const revealRef = React.useRef<AbortController | null>(null);
  const titleRef = React.useRef<HTMLElement>(null);
  const switcherRef = React.useRef<HTMLFieldSetElement>(null);
  /** Which app the phone shows. Listeners inside the phone read the ref. */
  const [app, setApp] = React.useState<DemoAppId>(demoApps[0].id);
  const appRef = React.useRef(app);
  /** A component to bring up once the app it is in has loaded. */
  const pendingRef = React.useRef<string | null>(null);
  const hasLoadedRef = React.useRef(false);
  /** Whether hovering explains the app. Listeners inside the phone read the ref. */
  const [inspecting, setInspecting] = React.useState(false);
  const inspectingRef = React.useRef(false);
  const drawnRef = React.useRef<{ box: Box; popupTop: number } | null>(null);
  // The last target stays rendered while it fades out.
  const [target, setTarget] = React.useState<Target | null>(null);
  const [visible, setVisible] = React.useState(false);
  /** A containing component to outline instead, while its link in the popup is hovered. */
  const [peek, setPeek] = React.useState<Part | null>(null);
  const [view, setView] = React.useState<PanelView | null>(null);
  const targetDoc = target ? getDoc(target.slug) : undefined;
  const isShownInPanel = view?.kind === "doc" && view.slug === target?.slug;

  const show = React.useCallback((found: Target | null) => {
    setPeek(null);
    setVisible(found !== null);
    if (found) setTarget((current) => current?.element === found.element && current.slug === found.slug ? current : found);
  }, []);

  const scheduleTarget = React.useCallback((next: () => Target | null, delay: number) => {
    clearTimeout(timerRef.current);
    timerRef.current = setTimeout(() => show(next()), delay);
  }, [show]);

  function toggleInspecting() {
    inspectingRef.current = !inspecting;
    setInspecting(!inspecting);
    clearTimeout(timerRef.current);
    show(null);
  }

  const keepTarget = React.useCallback(() => clearTimeout(timerRef.current), []);

  const loadApp = React.useCallback((next: DemoAppId) => {
    appRef.current = next;
    setApp(next);
    clearTimeout(timerRef.current);
    revealRef.current?.abort();
    show(null);
    // Replacing the page inside the phone keeps the browser's back button for this page.
    frameRef.current?.contentWindow?.location.replace(pathFor(next));
  }, [show]);

  const chooseApp = React.useCallback((next: DemoAppId) => {
    pendingRef.current = null;
    if (next !== appRef.current) loadApp(next);
    setView(null);
    openerRef.current = null;
    window.history.replaceState(null, "", hashFor(null, next));
  }, [loadApp]);

  const navigate = React.useCallback((next: PanelView, { reveal = true } = {}) => {
    if (!openerRef.current) openerRef.current = document.activeElement as HTMLElement | null;
    setView(next);
    window.history.replaceState(null, "", hashFor(next, appRef.current));
    revealRef.current?.abort();
    pendingRef.current = null;
    const frameDocument = frameRef.current?.contentDocument;
    if (next.kind !== "doc" || !reveal || !frameDocument) return;
    const bestApp = findAppFor(next.slug, appRef.current);
    if (bestApp && bestApp !== appRef.current) {
      pendingRef.current = next.slug;
      loadApp(bestApp);
      return;
    }
    const controller = new AbortController();
    revealRef.current = controller;
    clearTimeout(timerRef.current);
    show(null);
    void revealInDemo(frameDocument, appRef.current, next.slug, controller.signal).then((found) => {
      if (!controller.signal.aborted) show(found);
    });
  }, [loadApp, show]);

  const close = React.useCallback(() => {
    revealRef.current?.abort();
    setView(null);
    show(null);
    window.history.replaceState(null, "", hashFor(null, appRef.current));
    const opener = openerRef.current;
    openerRef.current = null;
    // The floating buttons are hidden while the panel is open, so wait for them to return.
    requestAnimationFrame(() => (opener?.isConnected ? opener : frameRef.current)?.focus());
  }, [show]);

  React.useEffect(() => {
    function followHash() {
      const next = viewFromHash();
      if (next) navigate(next);
      else chooseApp(appFromHash() ?? demoApps[0].id);
    }
    window.addEventListener("hashchange", followHash);
    return () => window.removeEventListener("hashchange", followHash);
  }, [chooseApp, navigate]);

  // Listen inside the phone. It is same-origin, so the demo itself needs no changes.
  React.useEffect(() => {
    const frame = frameRef.current;
    if (!frame) return;
    let detach: (() => void) | undefined;

    function attach() {
      detach?.();
      const frameWindow = frame?.contentWindow;
      const frameDocument = frame?.contentDocument;
      if (!frameWindow || !frameDocument || frameDocument.URL === "about:blank") return;
      // The previous app stays in place until the next one has loaded.
      if (frameWindow.location.pathname !== pathFor(appRef.current)) return;
      const controller = new AbortController();
      const options = { capture: true, signal: controller.signal };
      const media = window.matchMedia(desktop);

      // A stylesheet, because React may still be checking the attributes of <html>.
      const safeAreas = frameDocument.createElement("style");
      safeAreas.textContent = ":root:root { --pwa-safe-top: 54px; --pwa-safe-bottom: 26px; }";
      const applySafeAreas = () => {
        if (media.matches) frameDocument.head.append(safeAreas);
        else safeAreas.remove();
      };
      applySafeAreas();
      media.addEventListener("change", applySafeAreas, { signal: controller.signal });

      frameWindow.addEventListener("pointermove", (event) => {
        if (!inspectingRef.current || event.pointerType === "touch" || event.buttons || !media.matches) return;
        scheduleTarget(() => findTargetAt(frameDocument, event.clientX, event.clientY), restDelay);
      }, options);
      frameDocument.documentElement.addEventListener("pointerleave", () => { if (inspectingRef.current) scheduleTarget(() => null, leaveDelay); }, { signal: controller.signal });
      // A component chosen from the list stays outlined until the app is used.
      frameWindow.addEventListener("pointerdown", () => { if (!inspectingRef.current) show(null); }, options);
      // The app also moves focus itself, as sheets close and screens open. Only follow the Tab key.
      let tabbedAt = -Infinity;
      frameWindow.addEventListener("focusin", (event) => {
        const element = event.target as Element | null;
        if (inspectingRef.current && media.matches && performance.now() - tabbedAt < 200) scheduleTarget(() => findTarget(element), restDelay);
      }, options);
      frameWindow.addEventListener("keydown", (event) => {
        const element = event.target as Element | null;
        if (event.key === "Tab") tabbedAt = performance.now();
        if (!inspectingRef.current || event.key !== "i" || event.metaKey || event.ctrlKey || event.altKey || element?.closest("input, textarea, [contenteditable]")) return;
        const found = findTarget(element);
        if (found) navigate({ kind: "doc", slug: found.slug }, { reveal: false });
      }, options);
      // Links in the demo lead to documentation, which belongs out here rather than in the phone.
      frameWindow.addEventListener("click", (event) => {
        const link = (event.target as Element | null)?.closest?.("a[href]") as HTMLAnchorElement | null | undefined;
        if (!link) return;
        event.preventDefault();
        event.stopPropagation();
        const url = new URL(link.href);
        const slug = url.pathname.match(/^\/(?:components|hooks)\/([^/]+)$/)?.[1];
        if (slug && getDoc(slug)) navigate({ kind: "doc", slug }, { reveal: false });
        else if (url.pathname === "/") navigate({ kind: "list" });
        else if (getDemoAppByPath(url.pathname)) chooseApp(getDemoAppByPath(url.pathname)!.id);
        else window.location.assign(url);
      }, options);

      detach = () => {
        controller.abort();
        safeAreas.remove();
      };
      const pending = pendingRef.current;
      if (pending) navigate({ kind: "doc", slug: pending });
      if (hasLoadedRef.current) return;
      hasLoadedRef.current = true;
      const initial = viewFromHash();
      // The switcher may have been used before this page was ready to respond.
      const chosen = switcherRef.current?.querySelector<HTMLInputElement>("input:checked")?.value;
      const initialApp = appFromHash() ?? demoApps.find(({ id }) => id === chosen)?.id;
      if (initial) navigate(initial);
      else if (initialApp && initialApp !== appRef.current) loadApp(initialApp);
    }

    frame.addEventListener("load", attach);
    if (frame.contentDocument?.readyState === "complete") attach();
    return () => {
      frame.removeEventListener("load", attach);
      detach?.();
      clearTimeout(timerRef.current);
      revealRef.current?.abort();
      // In development, React runs this effect twice. Start over the second time.
      hasLoadedRef.current = false;
    };
  }, [chooseApp, loadApp, navigate, scheduleTarget, show]);

  // Glide to a new target, then follow it exactly while it scrolls, slides, or resizes.
  React.useLayoutEffect(() => {
    if (!target || !visible) {
      drawnRef.current = null;
      return;
    }
    const outlined = peek?.element ?? target.element;
    const from = drawnRef.current;
    const duration = window.matchMedia("(prefers-reduced-motion: reduce)").matches ? 0 : glideDuration;
    const start = performance.now();
    let animation = 0;

    const follow = () => {
      const outline = outlineRef.current;
      const popup = popupRef.current;
      const frame = frameRef.current;
      if (!outline || !popup || !frame) return;
      const { clientWidth, clientHeight } = frame;
      const box = outlined.isConnected ? measure(outlined, clientWidth, clientHeight) : null;
      const anchor = peek ? measure(target.element, clientWidth, clientHeight) : box;
      const arrived = box !== null && anchor !== null;
      outline.style.visibility = arrived ? "" : "hidden";
      popup.style.visibility = arrived ? "" : "hidden";
      if (!arrived) {
        if (outlined.isConnected && performance.now() - start < arrivalTime) animation = requestAnimationFrame(follow);
        else setVisible(false);
        return;
      }
      const progress = from && duration ? Math.min((performance.now() - start) / duration, 1) : 1;
      // Stay clear of the title wherever the popup could reach it.
      const title = titleRef.current?.getBoundingClientRect();
      const reachesTitle = title && (view !== null || (window.innerWidth - clientWidth) / 2 - popup.offsetWidth - 48 < title.right);
      const highest = reachesTitle ? title.bottom + 14 - frame.getBoundingClientRect().top : 48;
      const center = (anchor[1] + anchor[3] - popup.offsetHeight) / 2;
      const popupTop = Math.max(0, Math.min(Math.max(center, highest), clientHeight - popup.offsetHeight));
      const drawn = {
        box: from ? mix(from.box, box, progress) : box,
        popupTop: from ? mix([from.popupTop], [popupTop], progress)[0] : popupTop,
      };
      drawnRef.current = drawn;
      draw(outline, drawn.box);
      popup.style.transform = `translateY(${drawn.popupTop}px)`;
      animation = requestAnimationFrame(follow);
    };
    follow();
    return () => cancelAnimationFrame(animation);
  }, [peek, target, view, visible]);

  return (
    <div
      className="pd-root"
      data-panel={view ? "open" : undefined}
      onKeyDown={(event) => { if (event.key === "Escape" && view && !event.defaultPrevented && event.currentTarget.contains(event.target as Node)) close(); }}
    >
      {/* Named, because the app inside the phone has a header and main area of its own. */}
      <header aria-label="PWA UI" className="pd-title" ref={titleRef}>
        <h1>PWA UI</h1>
        <p>React components for web apps that feel installed.</p>
        <fieldset className="pd-apps" ref={switcherRef}>
          <legend className="sr-only">Example app</legend>
          {demoApps.map(({ id, label }) => (
            <label key={id}><input checked={app === id} name="example-app" onChange={() => chooseApp(id)} type="radio" value={id} />{label}</label>
          ))}
        </fieldset>
        <button aria-checked={inspecting} className="pd-switch" onClick={toggleInspecting} role="switch" type="button">
          <i aria-hidden="true" />Show details on hover
        </button>
      </header>

      <main aria-label="Phone" className="pd-phone">
        {targetDoc && target ? (
          <div
            className="pd-popup"
            data-compact={view ? "" : undefined}
            data-visible={visible ? "" : undefined}
            onPointerEnter={keepTarget}
            onPointerLeave={() => { if (inspecting) scheduleTarget(() => null, leaveDelay); }}
            ref={popupRef}
          >
            {/* The open panel already has the details, so only the name is worth repeating. */}
            {view ? (
              <h2>{isShownInPanel ? targetDoc.name : (
                <button onClick={() => navigate({ kind: "doc", slug: target.slug }, { reveal: false })} type="button">{targetDoc.name}<ChevronRight aria-hidden="true" size={15} /></button>
              )}</h2>
            ) : (
              <>
                <h2>{targetDoc.name}</h2>
                <p>{targetDoc.summary}</p>
                {target.parents.length ? (
                  <p className="pd-inside">Inside {target.parents.map((parent, index) => (
                    <React.Fragment key={parent.slug}>
                      {index ? " " : ""}
                      <span className="whitespace-nowrap">
                      <button
                        onBlur={() => setPeek(null)}
                        onClick={() => {
                          show({ ...parent, parents: target.parents.slice(index + 1) });
                          navigate({ kind: "doc", slug: parent.slug }, { reveal: false });
                        }}
                        onFocus={() => setPeek(parent)}
                        onPointerEnter={() => setPeek(parent)}
                        onPointerLeave={() => setPeek(null)}
                        type="button"
                      >{getDoc(parent.slug)?.name}</button>{index < target.parents.length - 1 ? "," : ""}
                      </span>
                    </React.Fragment>
                  ))}</p>
                ) : null}
                <button className="pd-details" onClick={() => navigate({ kind: "doc", slug: target.slug }, { reveal: false })} type="button">View details</button>
              </>
            )}
          </div>
        ) : null}
        <div className="pd-bezel">
          <div className="pd-screen">
            <iframe ref={frameRef} src="/demo" title="PWA UI demo app" />
            <div aria-hidden="true" className="pd-status">
              <span>9:41</span>
              <i />
              <span><Signal size={16} /><Wifi size={16} /><BatteryFull size={20} /></span>
            </div>
            <div aria-hidden="true" className="pd-home" />
            {target ? <div aria-hidden="true" className="pd-outline" data-visible={visible ? "" : undefined} ref={outlineRef} /> : null}
          </div>
        </div>
      </main>

      <nav aria-label="Use the library" className="pd-actions">
        <button onClick={() => navigate({ kind: "install" })} type="button"><Download aria-hidden="true" size={17} />Install</button>
        <button onClick={() => navigate({ kind: "list" })} type="button"><LayoutGrid aria-hidden="true" size={17} />Components</button>
        <a href="#introduction"><BookOpen aria-hidden="true" size={17} />Docs</a>
        <a href="https://github.com/pnewsam/pwa-ui"><Code2 aria-hidden="true" size={17} />GitHub</a>
      </nav>

      {view ? <DocsPanel onClose={close} onNavigate={navigate} view={view} /> : null}
    </div>
  );
}
