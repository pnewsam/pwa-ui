"use client";

import * as React from "react";
import { BookOpen, Check, ChevronRight, Download, Ellipsis, FolderOpen, Footprints, Hammer, Home, Inbox, LoaderCircle, Menu, MessageSquare, Plane, Plus, RefreshCw, RotateCcw, Search, Settings, Sprout, Trash2, UserPlus, type LucideIcon } from "lucide-react";
import Link from "next/link";

import { ActionSheet } from "../../../../../registry/components/action-sheet/action-sheet";
import { AppShell } from "../../../../../registry/components/app-shell/app-shell";
import { BottomSheet } from "../../../../../registry/components/bottom-sheet/bottom-sheet";
import { InstallPrompt } from "../../../../../registry/components/install-prompt/install-prompt";
import { KeyboardAvoidingView } from "../../../../../registry/components/keyboard-avoiding-view/keyboard-avoiding-view";
import { List } from "../../../../../registry/components/list/list";
import { SideMenu } from "../../../../../registry/components/side-menu/side-menu";
import { NavigationBar } from "../../../../../registry/components/navigation-bar/navigation-bar";
import { PullToRefresh } from "../../../../../registry/components/pull-to-refresh/pull-to-refresh";
import { StackNavigator, type StackNavigatorEntry } from "../../../../../registry/components/stack-navigator/stack-navigator";
import { TabBar } from "../../../../../registry/components/tab-bar/tab-bar";
import { UpdatePrompt } from "../../../../../registry/components/update-prompt/update-prompt";
import { useInstallPrompt } from "../../../../../registry/hooks/use-install-prompt";
import { useNetworkStatus } from "../../../../../registry/hooks/use-network-status";
import { useScrollRestoration } from "../../../../../registry/hooks/use-scroll-restoration";
import { useServiceWorkerUpdate } from "../../../../../registry/hooks/use-service-worker-update";

type DemoTab = "home" | "activity" | "settings";
type DemoStyle = "classic" | "soft";

const styleOptions: { value: DemoStyle; label: string }[] = [
  { value: "classic", label: "Classic" },
  { value: "soft", label: "Soft" },
];

const projectIcons: Record<string, LucideIcon> = {
  kitchen: Hammer,
  lisbon: Plane,
  garden: Sprout,
  "book-club": BookOpen,
  running: Footprints,
};

const surface = "rounded-[var(--pwa-surface-radius,1rem)] border-[length:var(--pwa-surface-border-width,1px)] border-border/70 bg-background shadow-[var(--pwa-surface-shadow,none)]";
const updatePosition = "absolute inset-x-3 bottom-[calc(var(--pwa-tab-bar-height,4rem)+var(--pwa-safe-bottom,0px)+0.75rem)] z-40";
const primaryText = "text-[length:var(--pwa-text-size,0.875rem)]";
const secondaryText = "text-[length:var(--pwa-text-size-secondary,0.875rem)]";

type Task = { title: string; done: boolean };

type Project = {
  id: string;
  title: string;
  summary: string;
  done?: boolean;
  tasks: Task[];
  notes: string[];
};

const task = (title: string, done = false): Task => ({ title, done });

const initialProjects: Project[] = [
  { id: "kitchen", title: "Kitchen remodel", summary: "Tile samples arrive Thursday", tasks: [task("Measure the counters", true), task("Choose a tile"), task("Book the electrician")], notes: ["The blue tile looks better in daylight."] },
  { id: "lisbon", title: "Lisbon trip", summary: "Flights booked, hotel next", tasks: [task("Book flights", true), task("Find a hotel in Alfama"), task("Reserve the Sintra train")], notes: ["Maya knows a good place for breakfast."] },
  { id: "garden", title: "Spring garden", summary: "Order seeds by the weekend", tasks: [task("Clear the raised beds", true), task("Order tomato seeds"), task("Fix the hose")], notes: ["Try basil next to the tomatoes."] },
  { id: "book-club", title: "Book club", summary: "Chapters 5 to 8 by Sunday", tasks: [task("Read chapters 1 to 4", true), task("Read chapters 5 to 8"), task("Pick the next book")], notes: ["Jon is hosting this time."] },
  { id: "running", title: "Half marathon", summary: "Week 6 of 12", tasks: [task("Tuesday intervals", true), task("Thursday easy run", true), task("Sunday long run")], notes: ["New shoes feel fine after 20 km."] },
];

/** Projects that arrive, one at a time, when the list is refreshed. */
const sharedProjects = [
  { title: "Birthday dinner", summary: "Shared by Maya" },
  { title: "Bike repair", summary: "Shared by Jon" },
  { title: "Photo wall", summary: "Shared by Priya" },
];

const activityKinds = [
  { title: "Maya added a note", project: "Lisbon trip", Icon: MessageSquare },
  { title: "You finished a task", project: "Half marathon", Icon: Check },
  { title: "Jon joined the project", project: "Book club", Icon: UserPlus },
  { title: "Priya added a note", project: "Spring garden", Icon: MessageSquare },
  { title: "Maya finished a task", project: "Kitchen remodel", Icon: Check },
];

const activityGroups = [
  { label: "Today", times: ["9:12", "8:47", "8:30", "7:55", "7:20", "6:58"] },
  { label: "Yesterday", times: ["18:05", "16:40", "14:22", "12:10", "11:36", "10:02", "9:15"] },
  { label: "Earlier this week", times: ["Tuesday", "Tuesday", "Tuesday", "Monday", "Monday", "Monday", "Monday", "Monday"] },
];

function PageHeading({ title, detail, className = "" }: { title: string; detail?: string; className?: string }) {
  return (
    <div className={`px-5 pb-5 pt-6 ${className}`}>
      <h1 className="text-[1.875rem] font-semibold leading-tight tracking-[-0.015em]">{title}</h1>
      {detail ? <p className={`mt-1.5 leading-snug text-muted-foreground ${secondaryText}`}>{detail}</p> : null}
    </div>
  );
}

function ProjectList({ projects, refreshed, onOpen, onRefresh }: {
  projects: Project[];
  refreshed: boolean;
  onOpen: (project: Project) => void;
  onRefresh: () => Promise<void>;
}) {
  return (
    <PullToRefresh className="h-full" data-testid="demo-refresh" onRefresh={onRefresh}>
      <PageHeading detail={refreshed ? "Updated just now" : "Pull down to refresh"} title="Projects" />
      <List className="px-3 pb-8">
        {projects.map((project) => {
          const Icon = project.done ? Check : projectIcons[project.id] ?? FolderOpen;
          return <List.Item description={project.done ? "Done" : project.summary} icon={<Icon />} key={project.id} onClick={() => onOpen(project)} title={project.title} trailing={<ChevronRight aria-hidden="true" />} />;
        })}
      </List>
    </PullToRefresh>
  );
}

function ProjectDetail({ project, onChange }: { project: Project; onChange: (change: Partial<Project>) => void }) {
  const [note, setNote] = React.useState("");
  const remaining = project.tasks.filter(({ done }) => !done).length;

  function addNote(event: React.FormEvent) {
    event.preventDefault();
    if (!note.trim()) return;
    onChange({ notes: [...project.notes, note.trim()] });
    setNote("");
  }

  return (
    <div className="min-h-full bg-background px-5 pb-8">
      <PageHeading className="-mx-5" detail={project.done ? "Done" : project.summary} title={project.title} />
      {project.tasks.length ? (
        <section>
          <h2 className={`font-semibold ${primaryText}`}>{remaining ? `${remaining} to do` : "All tasks done"}</h2>
          <div className="mt-1">
            {project.tasks.map((item, index) => (
              <label className={`flex min-h-12 cursor-pointer items-center gap-3 ${primaryText}`} key={item.title}>
                <input
                  checked={item.done}
                  className="size-5 shrink-0 accent-primary"
                  onChange={(event) => onChange({ tasks: project.tasks.map((other, otherIndex) => otherIndex === index ? { ...other, done: event.target.checked } : other) })}
                  type="checkbox"
                />
                <span className={item.done ? "text-muted-foreground line-through" : undefined}>{item.title}</span>
              </label>
            ))}
          </div>
        </section>
      ) : null}
      <section className="mt-6">
        <h2 className={`font-semibold ${primaryText}`}>Notes</h2>
        <ul className="mt-3 space-y-2">
          {project.notes.map((text, index) => (
            <li className={`rounded-[var(--pwa-surface-radius,1rem)] bg-muted/65 px-4 py-3 leading-snug [overflow-wrap:anywhere] ${primaryText}`} key={index}>{text}</li>
          ))}
        </ul>
        <KeyboardAvoidingView className="mt-3">
          <form className="flex items-center gap-2" onSubmit={addNote}>
            <input aria-label="Add a note" className="min-h-12 min-w-0 flex-1 rounded-[var(--pwa-control-radius,0.75rem)] border border-input bg-background px-4 text-base outline-none focus:ring-2 focus:ring-ring" onChange={(event) => setNote(event.target.value)} placeholder="Add a note" value={note} />
            <button className="min-h-12 rounded-[var(--pwa-control-radius,0.75rem)] bg-primary px-5 text-sm font-semibold text-primary-foreground outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2" type="submit">Add</button>
          </form>
        </KeyboardAvoidingView>
      </section>
    </div>
  );
}

function ProjectActions({ project, onChange, onDelete }: {
  project: Project;
  onChange: (change: Partial<Project>) => void;
  onDelete: () => void;
}) {
  return (
    <ActionSheet>
      <ActionSheet.Trigger data-slot="action-sheet-trigger" render={<NavigationBar.Action aria-label="Project actions"><Ellipsis aria-hidden="true" className="size-5" /></NavigationBar.Action>} />
      <ActionSheet.Content>
        <ActionSheet.Header>
          <ActionSheet.Title>{project.title}</ActionSheet.Title>
        </ActionSheet.Header>
        <ActionSheet.Group>
          <ActionSheet.Item onClick={() => onChange({ done: !project.done })}>
            {project.done ? <RotateCcw aria-hidden="true" /> : <Check aria-hidden="true" />}
            {project.done ? "Reopen project" : "Mark as done"}
          </ActionSheet.Item>
          <ActionSheet.Item onClick={onDelete} variant="destructive"><Trash2 aria-hidden="true" />Delete project</ActionSheet.Item>
        </ActionSheet.Group>
        <ActionSheet.Cancel>Cancel</ActionSheet.Cancel>
      </ActionSheet.Content>
    </ActionSheet>
  );
}

function ActivityTab() {
  return (
    <>
      <PageHeading title="Activity" />
      <div className="space-y-6 px-3 pb-8">
        {activityGroups.map(({ label, times }, group) => (
          <section key={label}>
            <h2 className={`px-2 pb-1 font-semibold ${secondaryText}`}>{label}</h2>
            <List>
              {times.map((time, index) => {
                const { title, project, Icon } = activityKinds[(index + group * 2) % activityKinds.length];
                return <List.Item description={`${project}, ${time}`} icon={<Icon />} key={index} title={title} />;
              })}
            </List>
          </section>
        ))}
      </div>
    </>
  );
}

function InstallExperience() {
  const install = useInstallPrompt();

  if (install.promptType === "native") {
    return <InstallPrompt icon={<Download />} installing={install.status === "prompting"} onInstall={() => { void install.prompt(); }} title="Install Field Notes" />;
  }
  if (install.isInstalled) return null;
  return (
    <InstallPrompt
      description={install.promptType === "ios-manual" ? undefined : "This browser has no install button to offer. On a phone, you can add the app yourself."}
      icon={<Download />}
      mode="manual"
      title="Install Field Notes"
    />
  );
}

function NewProject({ onCreate }: { onCreate: (title: string) => void }) {
  const formId = React.useId();
  const [open, setOpen] = React.useState(false);
  const [title, setTitle] = React.useState("");

  function create(event: React.FormEvent) {
    event.preventDefault();
    if (!title.trim()) return;
    onCreate(title.trim());
    setTitle("");
    setOpen(false);
  }

  return (
    <BottomSheet onOpenChange={setOpen} open={open}>
      <BottomSheet.Trigger render={<NavigationBar.Action aria-label="New project"><Plus aria-hidden="true" className="size-5" /></NavigationBar.Action>} />
      <BottomSheet.Content>
        <BottomSheet.Header>
          <BottomSheet.Title>New project</BottomSheet.Title>
          <BottomSheet.Description>You can add tasks and notes later.</BottomSheet.Description>
        </BottomSheet.Header>
        <form id={formId} onSubmit={create}>
          <label className={`grid gap-2 font-medium ${secondaryText}`}>
            Name
            <input className="min-h-12 rounded-[var(--pwa-control-radius,0.75rem)] border border-input bg-background px-4 text-base font-normal outline-none focus:ring-2 focus:ring-ring" onChange={(event) => setTitle(event.target.value)} placeholder="Paint the shed" value={title} />
          </label>
        </form>
        <BottomSheet.Footer>
          <BottomSheet.Close className="min-h-12 rounded-[var(--pwa-control-radius,0.75rem)] border border-border bg-muted/65 px-4 text-sm font-medium text-foreground transition-colors hover:bg-muted focus-visible:ring-offset-2">Cancel</BottomSheet.Close>
          <button className="min-h-12 rounded-[var(--pwa-control-radius,0.75rem)] bg-primary px-4 text-sm font-semibold text-primary-foreground outline-none transition-transform focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100" form={formId} type="submit">Create</button>
        </BottomSheet.Footer>
      </BottomSheet.Content>
    </BottomSheet>
  );
}

type AppearanceSettings = {
  style: DemoStyle;
  onStyleChange: (style: DemoStyle) => void;
  showLabels: boolean;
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

function AppearancePicker({ style, showLabels, sideMenu, onStyleChange, onShowLabelsChange, onSideMenuChange }: AppearanceSettings) {
  return (
    <div className={`grid gap-5 p-4 ${surface}`}>
      <Segmented legend="Style" name="demo-style" onChange={onStyleChange} options={styleOptions} value={style} />
      <Toggle checked={showLabels} label="Show tab labels" onChange={onShowLabelsChange} />
      <Toggle checked={sideMenu} label="Side menu" onChange={onSideMenuChange} />
    </div>
  );
}

function SettingsTab({ onCheckForUpdates, ...appearance }: AppearanceSettings & { onCheckForUpdates: () => void }) {
  return (
    <>
      <PageHeading title="Settings" />
      <div className="space-y-4 px-4 pb-8">
        <AppearancePicker {...appearance} />
        <button className={`flex min-h-14 w-full cursor-pointer items-center gap-3 px-4 text-left font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring ${surface} ${primaryText}`} onClick={onCheckForUpdates} type="button">
          <RefreshCw aria-hidden="true" className="size-5 text-muted-foreground" />
          Check for updates
        </button>
        <InstallExperience />
      </div>
    </>
  );
}

/** The demo app is always current, so "Check for updates" shows what a waiting update looks like. */
function SampleUpdate({ onDone }: { onDone: () => void }) {
  const [updating, setUpdating] = React.useState(false);

  React.useEffect(() => {
    if (!updating) return;
    const timer = setTimeout(onDone, 1400);
    return () => clearTimeout(timer);
  }, [onDone, updating]);

  return <UpdatePrompt onDismiss={onDone} onUpdate={() => setUpdating(true)} updating={updating} />;
}

function UpdateExperience({ sample, onSampleDone }: { sample: boolean; onSampleDone: () => void }) {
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

  if (update.status !== "waiting" && update.status !== "activating" && phase === "idle") {
    return sample ? <div className={updatePosition}><SampleUpdate onDone={onSampleDone} /></div> : null;
  }
  return (
    <div className={updatePosition}>
      <UpdatePrompt updating={phase === "applying" || update.status === "activating"} onUpdate={applyUpdate} />
    </div>
  );
}

export default function DemoPage() {
  const [tab, setTab] = React.useState<DemoTab>("home");
  const [selectedId, setSelectedId] = React.useState<string | null>(null);
  const [projects, setProjects] = React.useState(initialProjects);
  const [refreshCount, setRefreshCount] = React.useState(0);
  const [sampleUpdate, setSampleUpdate] = React.useState(false);
  const finishSampleUpdate = React.useCallback(() => setSampleUpdate(false), []);
  const selected = projects.find(({ id }) => id === selectedId) ?? null;
  const [style, setStyle] = React.useState<DemoStyle>("soft");
  const [showLabels, setShowLabels] = React.useState(true);
  const [sideMenu, setSideMenu] = React.useState(true);
  const network = useNetworkStatus();
  const { ref: tabScrollRef } = useScrollRestoration(`demo:${tab}`, { storage: "session" });

  // Sheets render in a portal outside the frame, so the document carries the style too.
  React.useLayoutEffect(() => {
    if (style === "soft") document.documentElement.setAttribute("data-pwa-style", "soft");
    return () => document.documentElement.removeAttribute("data-pwa-style");
  }, [style]);

  async function refresh() {
    await new Promise((resolve) => setTimeout(resolve, 220));
    addProject(sharedProjects[refreshCount % sharedProjects.length]);
    setRefreshCount(refreshCount + 1);
  }

  function addProject(project: { title: string; summary: string }) {
    setProjects((current) => [{ id: `added-${current.length}-${project.title}`, tasks: [], notes: [], ...project }, ...current]);
  }

  function changeProject(id: string, change: Partial<Project>) {
    setProjects((current) => current.map((project) => project.id === id ? { ...project, ...change } : project));
  }

  function deleteProject(id: string) {
    setSelectedId(null);
    setProjects((current) => current.filter((project) => project.id !== id));
  }

  function openProject(project: Project) {
    setTab("home");
    setSelectedId(project.id);
  }

  function selectTab(next: DemoTab) {
    if (next === tab && !selected) return;
    setSelectedId(null);
    setTab(next);
  }

  const entries: StackNavigatorEntry[] = [
    {
      key: "projects",
      label: "Projects",
      content: <ProjectList onOpen={openProject} onRefresh={refresh} projects={projects} refreshed={refreshCount > 0} />,
    },
    ...(selected ? [{ key: selected.id, label: selected.title, content: <ProjectDetail onChange={(change) => changeProject(selected.id, change)} project={selected} /> }] : []),
  ];
  const title = selected ? selected.title : tab === "home" ? "Field Notes" : tab === "activity" ? "Activity" : "Settings";

  return (
    <div className="relative h-full w-full sm:h-[min(52rem,calc(100dvh-3rem))] sm:max-w-[27rem] sm:overflow-hidden sm:rounded-[2rem] sm:border sm:border-zinc-300 sm:shadow-[0_24px_80px_rgb(0_0_0/0.16)]" data-pwa-style={style === "soft" ? "soft" : undefined} data-testid="demo-frame">
      {/* On a detail screen the left-edge swipe goes back, so it must not open the menu. */}
      <SideMenu edgeSwipe={sideMenu && !selected}>
            <AppShell className="h-full">
              <AppShell.Header>
                {network.status === "offline" ? <p className="flex min-h-11 items-center justify-center border-b border-border/70 bg-muted px-4 py-2 text-center text-sm text-muted-foreground" role="status">You’re offline. Everything here still works.</p> : null}
                <NavigationBar>
                  <NavigationBar.Leading>
                    {selected ? <NavigationBar.BackButton aria-label="Back to projects" onClick={() => setSelectedId(null)} /> : sideMenu ? <SideMenu.Trigger render={<NavigationBar.Action aria-label="Open menu"><Menu aria-hidden="true" className="size-5" /></NavigationBar.Action>} /> : null}
                  </NavigationBar.Leading>
                  <NavigationBar.Title>{title}</NavigationBar.Title>
                  <NavigationBar.Trailing>
                    {selected ? <ProjectActions onChange={(change) => changeProject(selected.id, change)} onDelete={() => deleteProject(selected.id)} project={selected} /> : null}
                    {tab === "home" && !selected ? <NewProject onCreate={(title) => addProject({ title, summary: "Nothing planned yet" })} /> : null}
                  </NavigationBar.Trailing>
                </NavigationBar>
              </AppShell.Header>
              <AppShell.Main className="overflow-hidden">
                {tab === "home" ? <StackNavigator backGesture="auto" entries={entries} onPop={() => setSelectedId(null)} /> : null}
                {tab === "home" ? null : (
                  <section className="h-full overflow-y-auto" data-pwa-scroll-view="" data-testid={`${tab}-scroll`} ref={tabScrollRef}>
                    {tab === "activity" ? <ActivityTab /> : <SettingsTab onCheckForUpdates={() => setSampleUpdate(true)} onShowLabelsChange={setShowLabels} onSideMenuChange={setSideMenu} onStyleChange={setStyle} showLabels={showLabels} sideMenu={sideMenu} style={style} />}
                  </section>
                )}
              </AppShell.Main>
              <AppShell.Footer keyboardBehavior="hide">
                <TabBar labels={showLabels ? "visible" : "hidden"}>
                  <TabBar.Item active={tab === "home"} icon={<Home />} label="Home" onClick={() => selectTab("home")} />
                  <TabBar.Item active={tab === "activity"} icon={<Inbox />} label="Activity" onClick={() => selectTab("activity")} />
                  <TabBar.Item active={tab === "settings"} icon={<Settings />} label="Settings" onClick={() => selectTab("settings")} />
                </TabBar>
              </AppShell.Footer>
            </AppShell>
        {sideMenu ? <DemoMenu onOpenProject={openProject} projects={projects} selected={selected} /> : null}
      </SideMenu>
      <UpdateExperience onSampleDone={finishSampleUpdate} sample={sampleUpdate} />
    </div>
  );
}
