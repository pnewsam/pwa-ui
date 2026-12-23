"use client";

import * as React from "react";
import { BookOpen, Bell, ChevronRight, CloudOff, Download, FolderOpen, Home, Inbox, Layers, LoaderCircle, Menu, Package, Plus, Settings, Search, Smartphone, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { AppShell } from "../../../../../registry/components/app-shell/app-shell";
import { BottomSheet } from "../../../../../registry/components/bottom-sheet/bottom-sheet";
import { InstallPrompt } from "../../../../../registry/components/install-prompt/install-prompt";
import { List } from "../../../../../registry/components/list/list";
import { SideMenu } from "../../../../../registry/components/side-menu/side-menu";
import { NavigationBar } from "../../../../../registry/components/navigation-bar/navigation-bar";
import { OfflineBanner } from "../../../../../registry/components/offline-banner/offline-banner";
import { PullToRefresh } from "../../../../../registry/components/pull-to-refresh/pull-to-refresh";
import { StackNavigator, type StackNavigatorEntry } from "../../../../../registry/components/stack-navigator/stack-navigator";
import { TabBar } from "../../../../../registry/components/tab-bar/tab-bar";
import { UpdatePrompt } from "../../../../../registry/components/update-prompt/update-prompt";
import { useHaptics } from "../../../../../registry/hooks/use-haptics";
import { useInstallPrompt } from "../../../../../registry/hooks/use-install-prompt";
import { useNetworkStatus } from "../../../../../registry/hooks/use-network-status";
import { useScrollRestoration } from "../../../../../registry/hooks/use-scroll-restoration";
import { useServiceWorkerUpdate } from "../../../../../registry/hooks/use-service-worker-update";

type DemoTab = "home" | "activity" | "settings";
type DemoChrome = "default" | "floating" | "plain";
type DemoStyle = "classic" | "soft";

const chromeOptions: { value: DemoChrome; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "floating", label: "Floating" },
  { value: "plain", label: "Plain" },
];

const styleOptions: { value: DemoStyle; label: string }[] = [
  { value: "classic", label: "Classic" },
  { value: "soft", label: "Soft" },
];

const projectIcons: Record<string, LucideIcon> = {
  "native-feel": Layers,
  offline: CloudOff,
  install: Download,
  qa: Smartphone,
  registry: Package,
};

const surface = "rounded-[var(--pwa-surface-radius,1rem)] border-[length:var(--pwa-surface-border-width,1px)] border-border/70 bg-background shadow-[var(--pwa-surface-shadow,none)]";
const primaryText = "text-[length:var(--pwa-text-size,0.875rem)]";
const secondaryText = "text-[length:var(--pwa-text-size-secondary,0.875rem)]";

type Project = {
  id: string;
  title: string;
  note: string;
  status: string;
};

const initialProjects: Project[] = [
  { id: "native-feel", title: "Native feel layer", note: "Navigation, physics, and tactile feedback", status: "In progress" },
  { id: "offline", title: "Offline states", note: "Clear feedback without blocking work", status: "Review" },
  { id: "install", title: "Install flow", note: "One honest path per platform", status: "Ready" },
  { id: "qa", title: "Device QA", note: "iOS and Android verification matrix", status: "Planned" },
  { id: "registry", title: "Registry release", note: "Copy source into a clean consumer", status: "Ready" },
];

function PageHeading({ title, eyebrow, hint, href, className = "" }: {
  title: string;
  eyebrow?: string;
  hint: string;
  href: string;
  className?: string;
}) {
  return (
    <div className={`px-5 pb-5 pt-6 ${className}`}>
      {eyebrow ? <p className={`mb-1 text-muted-foreground ${secondaryText}`}>{eyebrow}</p> : null}
      <h1 className="text-[1.875rem] font-semibold leading-tight tracking-[-0.035em]">{title}</h1>
      <Link className={`mt-1.5 block rounded-sm leading-snug outline-none focus-visible:ring-2 focus-visible:ring-ring ${secondaryText}`} href={href}>
        {/* The site-wide link color would override a class on the link itself. */}
        <span className="text-muted-foreground">
          {hint}
          <ChevronRight aria-hidden="true" className="ml-0.5 inline size-4 align-[-0.2em]" />
        </span>
      </Link>
    </div>
  );
}

function ProjectList({ projects, refreshCount, onOpen, onRefresh }: {
  projects: Project[];
  refreshCount: number;
  onOpen: (project: Project) => void;
  onRefresh: () => Promise<void>;
}) {
  return (
    <PullToRefresh className="h-full" data-testid="demo-refresh" onRefresh={onRefresh}>
      <PageHeading
        eyebrow={refreshCount ? `Refreshed ${refreshCount} time${refreshCount === 1 ? "" : "s"}` : undefined}
        hint="Pull down to refresh."
        href="/components/pull-to-refresh"
        title="Projects"
      />
      <List className="px-3 pb-8">
        {projects.map((project) => {
          const Icon = projectIcons[project.id] ?? FolderOpen;
          return <List.Item description={project.note} icon={<Icon />} key={project.id} onClick={() => onOpen(project)} title={project.title} trailing={<ChevronRight aria-hidden="true" />} />;
        })}
      </List>
    </PullToRefresh>
  );
}

function ProjectDetail({ project }: { project: Project }) {
  return (
    <div className="min-h-full bg-background px-5 pb-8">
      <PageHeading className="-mx-5" eyebrow={project.status} hint="When installed, swipe from the edge." href="/components/stack-navigator" title={project.title} />
      <p className={`leading-relaxed text-muted-foreground ${secondaryText}`}>{project.note}. Return to the list and its scroll position and DOM state are still there.</p>
      <div className="mt-8 space-y-3">
        {["Interaction model", "Accessibility pass", "Device verification"].map((item, index) => (
          <div className="flex items-center gap-3 rounded-[var(--pwa-surface-radius,1rem)] bg-muted/65 p-4" key={item}>
            <span className="grid size-7 place-items-center rounded-full bg-background text-xs font-medium">{index + 1}</span>
            <span className={`font-medium ${primaryText}`}>{item}</span>
          </div>
        ))}
      </div>
    </div>
  );
}

function ActivityTab() {
  return (
    <>
      <PageHeading hint="Scroll, switch tabs, and come back to the same place." href="/hooks/use-scroll-restoration" title="Activity" />
      <div className="px-3 pb-8">
        <List>
          {Array.from({ length: 22 }, (_, index) => (
            <List.Item description={`Native-feel checkpoint ${index + 1}`} icon={<Bell />} key={index} title="Project update" />
          ))}
        </List>
      </div>
    </>
  );
}

function InstallExperience() {
  const install = useInstallPrompt();

  if (install.promptType === "native") {
    return <InstallPrompt icon={<Plus />} installing={install.status === "prompting"} onInstall={() => { void install.prompt(); }} title="Install the demo" />;
  }
  if (install.promptType === "ios-manual") {
    return <InstallPrompt icon={<Plus />} mode="manual" title="Install the demo" />;
  }
  return (
    <div className={`${surface} p-4`}>
      <strong className={`${primaryText} font-medium`}>{install.isInstalled ? "Running as an installed app" : "Install prompt unavailable here"}</strong>
      <p className={`mt-1 leading-snug text-muted-foreground ${secondaryText}`}>{install.isInstalled ? "The focused standalone window is active." : "Open this demo in a supported mobile browser to try its native or manual install path."}</p>
    </div>
  );
}

function NoteSheet() {
  const [title, setTitle] = React.useState("");

  return (
    <BottomSheet>
      <BottomSheet.Trigger className={`flex min-h-14 w-full items-center gap-3 px-4 text-left font-medium ${surface} ${primaryText}`}>
        <span className="grid size-8 place-items-center rounded-xl bg-muted"><Plus className="size-4" /></span>
        New note
        <ChevronRight className="ml-auto size-4 text-muted-foreground" />
      </BottomSheet.Trigger>
      <BottomSheet.Content>
        <BottomSheet.Header>
          <BottomSheet.Title>New project note</BottomSheet.Title>
          <BottomSheet.Description>The sheet follows the software keyboard instead of covering the field.</BottomSheet.Description>
        </BottomSheet.Header>
        <label className={`grid gap-2 font-medium ${secondaryText}`}>
          Note title
          <input className="min-h-12 rounded-[var(--pwa-control-radius,0.75rem)] border border-input bg-background px-4 text-base font-normal outline-none focus:ring-2 focus:ring-ring" onChange={(event) => setTitle(event.target.value)} placeholder="Device QA observations" value={title} />
        </label>
        <BottomSheet.Footer>
          <BottomSheet.Close className="min-h-12 rounded-[var(--pwa-control-radius,0.75rem)] border border-border bg-muted/65 px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-offset-2">Cancel</BottomSheet.Close>
          <BottomSheet.Close className="min-h-12 rounded-[var(--pwa-control-radius,0.75rem)] bg-primary px-4 text-sm font-semibold text-primary-foreground transition-transform active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100">Save note</BottomSheet.Close>
        </BottomSheet.Footer>
      </BottomSheet.Content>
    </BottomSheet>
  );
}

type AppearanceSettings = {
  style: DemoStyle;
  onStyleChange: (style: DemoStyle) => void;
  chrome: DemoChrome;
  showLabels: boolean;
  onChromeChange: (chrome: DemoChrome) => void;
  onShowLabelsChange: (showLabels: boolean) => void;
  sideMenu: boolean;
  onSideMenuChange: (sideMenu: boolean) => void;
};

function Segmented<Value extends string>({ legend, name, options, value, onChange }: {
  legend: string;
  name: string;
  options: { value: Value; label: string }[];
  value: Value;
  onChange: (value: Value) => void;
}) {
  return (
    <fieldset>
      <legend className={`font-medium ${primaryText}`}>{legend}</legend>
      <div className="demo-segmented mt-3" data-count={options.length}>
        {options.map((option) => (
          <label key={option.value}>
            <input checked={value === option.value} name={name} onChange={() => onChange(option.value)} type="radio" value={option.value} />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}

function DemoMenu({ projects, selected, onOpenProject }: {
  projects: Project[];
  selected: Project | null;
  onOpenProject: (project: Project) => void;
}) {
  const [query, setQuery] = React.useState("");
  const matches = projects.filter((project) => project.title.toLowerCase().includes(query.trim().toLowerCase()));

  return (
    <SideMenu.Content>
      <SideMenu.Header>
        <label className="flex min-h-11 items-center gap-2 rounded-[var(--pwa-control-radius,0.75rem)] bg-muted px-4 text-muted-foreground focus-within:ring-2 focus-within:ring-ring">
          <Search aria-hidden="true" className="size-4 shrink-0" />
          <span className="sr-only">Search projects</span>
          <input className="min-w-0 flex-1 bg-transparent text-base text-foreground outline-none placeholder:text-muted-foreground" onChange={(event) => setQuery(event.target.value)} placeholder="Search" type="search" value={query} />
        </label>
      </SideMenu.Header>
      <SideMenu.Body>
        <SideMenu.Group label="Projects">
          {matches.map((project) => (
            <SideMenu.Item active={selected?.id === project.id} key={project.id} onClick={() => onOpenProject(project)} title={project.title} />
          ))}
        </SideMenu.Group>
        {matches.length === 0 ? <p className="px-3 text-sm text-muted-foreground" role="status">No matching projects</p> : null}
      </SideMenu.Body>
      <SideMenu.Footer>
        <SideMenu.Group>
          <SideMenu.Item icon={<BookOpen />} render={<Link href="/" />} title="Documentation" />
        </SideMenu.Group>
      </SideMenu.Footer>
    </SideMenu.Content>
  );
}

function Toggle({ label, checked, onChange }: { label: string; checked: boolean; onChange: (checked: boolean) => void }) {
  return (
    <label className={`flex min-h-11 cursor-pointer items-center justify-between font-medium ${primaryText}`}>
      {label}
      <input checked={checked} className="size-5 accent-primary" onChange={(event) => onChange(event.target.checked)} type="checkbox" />
    </label>
  );
}

function AppearancePicker({ style, chrome, showLabels, sideMenu, onStyleChange, onChromeChange, onShowLabelsChange, onSideMenuChange }: AppearanceSettings) {
  return (
    <div className={`grid gap-5 p-4 ${surface}`}>
      <Segmented legend="Style" name="demo-style" onChange={onStyleChange} options={styleOptions} value={style} />
      <Segmented legend="Tab bar" name="demo-chrome" onChange={onChromeChange} options={chromeOptions} value={chrome} />
      <Toggle checked={showLabels} label="Show tab labels" onChange={onShowLabelsChange} />
      <Toggle checked={sideMenu} label="Side menu" onChange={onSideMenuChange} />
    </div>
  );
}

function SettingsTab(appearance: AppearanceSettings) {
  return (
    <>
      <PageHeading hint="Change how the demo looks and moves." href="/guides/styles" title="Settings" />
      <div className="space-y-4 px-4 pb-8">
        <AppearancePicker {...appearance} />
        <NoteSheet />
        <InstallExperience />
        <Link className={`flex min-h-14 items-center gap-3 px-4 font-medium ${surface} ${primaryText}`} href="/guides/app-layout">
          <span className="grid size-8 place-items-center rounded-xl bg-muted"><BookOpen className="size-4" /></span>
          Read the composition guide
          <ChevronRight className="ml-auto size-4 text-muted-foreground" />
        </Link>
      </div>
    </>
  );
}

function UpdateExperience() {
  const update = useServiceWorkerUpdate({ scope: "/", checkOnMount: true });
  const [phase, setPhase] = React.useState<"idle" | "applying" | "handoff">("idle");
  const startedAtRef = React.useRef(0);
  const handoffTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const reloadTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => () => {
    if (handoffTimerRef.current) clearTimeout(handoffTimerRef.current);
    if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
  }, []);

  React.useEffect(() => {
    if (phase === "idle" || update.status !== "updated") return;
    const elapsed = performance.now() - startedAtRef.current;
    reloadTimerRef.current = setTimeout(() => window.location.reload(), Math.max(0, 900 - elapsed));
    return () => {
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
    };
  }, [phase, update.status]);

  function applyUpdate() {
    if (phase !== "idle") return;
    startedAtRef.current = performance.now();
    setPhase("applying");
    if (!update.applyUpdate()) {
      setPhase("idle");
      return;
    }
    handoffTimerRef.current = setTimeout(() => setPhase("handoff"), 420);
  }

  if (phase === "handoff") {
    return (
      <div className="absolute inset-0 z-[60] grid place-items-center bg-background px-8 text-center" data-testid="update-handoff" role="status" aria-live="polite">
        <div>
          <LoaderCircle aria-hidden="true" className="mx-auto size-7 animate-spin text-muted-foreground motion-reduce:animate-none" />
          <p className="mt-4 text-base font-medium">Updating PWA UI</p>
          <p className="mt-1 text-sm text-muted-foreground">Reopening with the latest version…</p>
        </div>
      </div>
    );
  }

  if (update.status !== "waiting" && update.status !== "activating" && phase === "idle") return null;
  return (
    <div className="absolute inset-x-3 bottom-3 z-40">
      <UpdatePrompt updating={phase === "applying" || update.status === "activating"} onUpdate={applyUpdate} />
    </div>
  );
}

export default function DemoPage() {
  const [tab, setTab] = React.useState<DemoTab>("home");
  const [selected, setSelected] = React.useState<Project | null>(null);
  const [projects, setProjects] = React.useState(initialProjects);
  const [refreshCount, setRefreshCount] = React.useState(0);
  const [style, setStyle] = React.useState<DemoStyle>("soft");
  const [chrome, setChrome] = React.useState<DemoChrome>("floating");
  const [showLabels, setShowLabels] = React.useState(true);
  const [sideMenu, setSideMenu] = React.useState(true);
  const network = useNetworkStatus();
  const haptics = useHaptics();
  const { ref: tabScrollRef } = useScrollRestoration(`demo:${tab}`, { storage: "session" });

  // Sheets render in a portal outside the frame, so the document carries the style too.
  React.useLayoutEffect(() => {
    if (style === "soft") document.documentElement.setAttribute("data-pwa-style", "soft");
    return () => document.documentElement.removeAttribute("data-pwa-style");
  }, [style]);

  async function refresh() {
    await new Promise((resolve) => setTimeout(resolve, 220));
    const next = refreshCount + 1;
    setRefreshCount(next);
    setProjects((current) => [{ id: `fresh-${next}`, title: `Fresh from refresh ${next}`, note: "New demo data arrived", status: "New" }, ...current]);
    haptics.success();
  }

  function openProject(project: Project) {
    setTab("home");
    setSelected(project);
  }

  function selectTab(next: DemoTab) {
    if (next === tab && !selected) return;
    haptics.tap();
    setSelected(null);
    setTab(next);
  }

  const entries: StackNavigatorEntry[] = [
    {
      key: "projects",
      label: "Projects",
      content: <ProjectList onOpen={setSelected} onRefresh={refresh} projects={projects} refreshCount={refreshCount} />,
    },
    ...(selected ? [{ key: selected.id, label: selected.title, content: <ProjectDetail project={selected} /> }] : []),
  ];
  // The page background shows through overlay chrome, so only docked chrome paints its own.
  const docked = chrome === "default";
  const title = selected ? selected.title : tab === "home" ? "PWA UI Demo" : tab === "activity" ? "Activity" : "Settings";

  return (
    <div className="relative h-full w-full sm:h-[min(52rem,calc(100dvh-3rem))] sm:max-w-[27rem] sm:overflow-hidden sm:rounded-[2rem] sm:border sm:border-zinc-300 sm:shadow-[0_24px_80px_rgb(0_0_0/0.16)]" data-pwa-style={style === "soft" ? "soft" : undefined} data-testid="demo-frame">
      {/* On a detail screen the left-edge swipe goes back, so it must not open the menu. */}
      <SideMenu edgeSwipe={sideMenu && !selected}>
            <AppShell className={docked ? "h-full bg-zinc-50" : "h-full"}>
              <AppShell.Header className={docked ? "bg-background" : undefined}>
                {network.status === "offline" ? <OfflineBanner>Offline demo mode. Your current view still works.</OfflineBanner> : null}
                <NavigationBar variant={docked ? "default" : "plain"}>
                  <NavigationBar.Leading>
                    {selected ? <NavigationBar.BackButton aria-label="Back to projects" onClick={() => setSelected(null)} /> : sideMenu ? <SideMenu.Trigger render={<NavigationBar.Action aria-label="Open menu"><Menu aria-hidden="true" className="size-5" /></NavigationBar.Action>} /> : null}
                  </NavigationBar.Leading>
                  <NavigationBar.Title>{title}</NavigationBar.Title>
                  <NavigationBar.Trailing><NavigationBar.Action className={`px-4 ${secondaryText}`} render={<Link href="/" />}>Docs</NavigationBar.Action></NavigationBar.Trailing>
                </NavigationBar>
              </AppShell.Header>
              <AppShell.Main className="overflow-hidden">
                {tab === "home" ? <StackNavigator backGesture="auto" entries={entries} onPop={() => setSelected(null)} /> : null}
                {tab === "home" ? null : (
                  <section className="h-full overflow-y-auto" data-pwa-scroll-view="" data-testid={`${tab}-scroll`} ref={tabScrollRef}>
                    {tab === "activity" ? <ActivityTab /> : <SettingsTab chrome={chrome} onChromeChange={setChrome} onShowLabelsChange={setShowLabels} onSideMenuChange={setSideMenu} onStyleChange={setStyle} showLabels={showLabels} sideMenu={sideMenu} style={style} />}
                  </section>
                )}
              </AppShell.Main>
              <AppShell.Footer keyboardBehavior="hide" className={docked ? "bg-background" : undefined}>
                <TabBar labels={showLabels ? "visible" : "hidden"} variant={chrome}>
                  <TabBar.Item active={tab === "home"} icon={<Home />} label="Home" onClick={() => selectTab("home")} />
                  <TabBar.Item active={tab === "activity"} icon={<Inbox />} label="Activity" onClick={() => selectTab("activity")} />
                  <TabBar.Item active={tab === "settings"} icon={<Settings />} label="Settings" onClick={() => selectTab("settings")} />
                </TabBar>
              </AppShell.Footer>
            </AppShell>
        {sideMenu ? <DemoMenu onOpenProject={openProject} projects={projects} selected={selected} /> : null}
      </SideMenu>
      <UpdateExperience />
    </div>
  );
}
