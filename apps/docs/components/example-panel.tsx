"use client";

import * as React from "react";
import {
  ArrowLeft,
  Bell,
  Check,
  Download,
  Home,
  MoreHorizontal,
  Search,
  Send,
  Share2,
  Trash2,
  User,
  Menu,
} from "lucide-react";

import { CodeBlock } from "@/components/code-block";
import { ActionSheet } from "../../../registry/components/action-sheet/action-sheet";
import { AppShell } from "../../../registry/components/app-shell/app-shell";
import { BottomSheet } from "../../../registry/components/bottom-sheet/bottom-sheet";
import { KeyboardAvoidingView } from "../../../registry/components/keyboard-avoiding-view/keyboard-avoiding-view";
import { InstallPrompt } from "../../../registry/components/install-prompt/install-prompt";
import { List } from "../../../registry/components/list/list";
import { SideMenu } from "../../../registry/components/side-menu/side-menu";
import { NavigationBar } from "../../../registry/components/navigation-bar/navigation-bar";
import { OfflineBanner } from "../../../registry/components/offline-banner/offline-banner";
import { PWAProvider } from "../../../registry/components/pwa-provider/pwa-provider";
import { PullToRefresh } from "../../../registry/components/pull-to-refresh/pull-to-refresh";
import { ResponsiveDialog } from "../../../registry/components/responsive-dialog/responsive-dialog";
import { SafeArea } from "../../../registry/components/safe-area/safe-area";
import { StackNavigator, useStackNavigator, type StackNavigatorEntry } from "../../../registry/components/stack-navigator/stack-navigator";
import { TabBar, type TabBarVariant } from "../../../registry/components/tab-bar/tab-bar";
import { UpdatePrompt } from "../../../registry/components/update-prompt/update-prompt";
import type { ComponentSlug } from "@/lib/component-docs";

function DemoButton({ children }: { children: React.ReactNode }) {
  return <span className="demo-button">{children}</span>;
}

function DemoPhone({ children, className }: { children: React.ReactNode; className: string }) {
  return (
    <div className={`demo-phone ${className}`}>
      <div className="demo-phone-viewport">{children}</div>
    </div>
  );
}

function AppShellDemo() {
  return (
    <DemoPhone className="demo-phone-tall">
      <AppShell className="demo-app-shell">
        <AppShell.Header>
          <NavigationBar>
            <NavigationBar.Leading><NavigationBar.BackButton aria-label="Go back" /></NavigationBar.Leading>
            <NavigationBar.Title>Today</NavigationBar.Title>
            <NavigationBar.Trailing><button className="demo-icon-button" aria-label="Notifications"><Bell size={17} /></button></NavigationBar.Trailing>
          </NavigationBar>
        </AppShell.Header>
        <AppShell.Main className="demo-feed">
          <p className="demo-overline">Friday, August 15</p>
          <h3>Good morning.</h3>
          <div className="demo-card demo-card-dark"><small>Next up</small><strong>Plan the product review</strong><span>10:30 AM · Studio</span></div>
          <div className="demo-card"><small>Later</small><strong>Check release notes</strong><span>2 items remaining</span></div>
        </AppShell.Main>
        <AppShell.Footer>
          <TabBar>
            <TabBar.Item icon={<Home size={19} />} label="Home" active />
            <TabBar.Item icon={<Search size={19} />} label="Search" />
            <TabBar.Item icon={<User size={19} />} label="Profile" />
          </TabBar>
        </AppShell.Footer>
      </AppShell>
    </DemoPhone>
  );
}

function PWAProviderDemo() {
  return (
    <PWAProvider>
      <div className="demo-center">
        <span className="docs-list-icon"><Check size={14} /></span>
        <strong>Viewport tokens are active</strong>
        <p className="demo-caption">One provider keeps application chrome and keyboard-aware layouts in sync.</p>
      </div>
    </PWAProvider>
  );
}

function SafeAreaDemo() {
  return (
    <div className="safe-area-stage">
      <div className="safe-area-device" style={{ "--pwa-safe-top": "28px", "--pwa-safe-right": "14px", "--pwa-safe-bottom": "24px", "--pwa-safe-left": "14px" } as React.CSSProperties}>
        <SafeArea className="safe-area-demo-content">
          <div className="safe-area-island" />
          <div className="safe-area-message"><strong>Content stays clear</strong><span>Insets are applied on every requested edge.</span></div>
          <div className="safe-area-home-indicator" />
        </SafeArea>
        <span className="inset-label inset-label-top">top</span>
        <span className="inset-label inset-label-bottom">bottom</span>
      </div>
    </div>
  );
}

function PullToRefreshDemo() {
  const [refreshes, setRefreshes] = React.useState(0);

  async function refresh() {
    await new Promise((resolve) => setTimeout(resolve, 700));
    setRefreshes((count) => count + 1);
  }

  return (
    <DemoPhone className="demo-phone-tall">
      <div className="flex h-full min-h-0 flex-col bg-background">
        <div className="shrink-0 border-b border-border px-5 py-4">
          <strong className="text-sm">Inbox</strong>
          <p className="mt-1 text-xs text-muted-foreground">Pull the list down to refresh · {refreshes} complete</p>
        </div>
        <PullToRefresh className="min-h-0 flex-1" onRefresh={refresh}>
          <div className="space-y-2 p-3">
            {["Design review", "Release checklist", "Device QA", "Offline states", "Install flow"].map((label, index) => (
              <div className="rounded-xl border border-border bg-card p-3" key={label}>
                <strong className="block text-sm font-medium">{label}</strong>
                <span className="text-xs text-muted-foreground">Updated {index + 2} minutes ago</span>
              </div>
            ))}
          </div>
        </PullToRefresh>
      </div>
    </DemoPhone>
  );
}

function StackDetailDemo() {
  const { pop } = useStackNavigator();

  return (
    <div className="min-h-full bg-background">
      <NavigationBar>
        <NavigationBar.Leading><NavigationBar.BackButton aria-label="Back to projects" data-autofocus onClick={pop} /></NavigationBar.Leading>
        <NavigationBar.Title>Project</NavigationBar.Title>
      </NavigationBar>
      <div className="p-5">
        <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">In progress</p>
        <h3 className="mt-2 text-xl font-medium">Native feel layer</h3>
        <p className="mt-3 text-sm leading-6 text-muted-foreground">Covered list state and scroll stay mounted behind this detail view.</p>
      </div>
    </div>
  );
}

function StackNavigatorDemo() {
  const [detailOpen, setDetailOpen] = React.useState(false);
  const entries: StackNavigatorEntry[] = [
    {
      key: "projects",
      label: "Projects",
      content: (
        <div className="min-h-full bg-background">
          <NavigationBar><NavigationBar.Title>Projects</NavigationBar.Title></NavigationBar>
          <div className="space-y-2 p-3">
            {["Native feel layer", "Offline states", "Install flow", "Device QA"].map((project, index) => (
              <button className="flex w-full items-center justify-between rounded-xl border border-border bg-card p-3 text-left" key={project} onClick={() => index === 0 && setDetailOpen(true)} type="button">
                <span><strong className="block text-sm font-medium">{project}</strong><small className="text-muted-foreground">{index + 2} tasks</small></span>
                <span aria-hidden="true">›</span>
              </button>
            ))}
          </div>
        </div>
      ),
    },
    ...(detailOpen ? [{ key: "project", label: "Project detail", content: <StackDetailDemo /> }] : []),
  ];

  return (
    <DemoPhone className="demo-phone-tall">
      <StackNavigator backGesture="auto" entries={entries} onPop={() => setDetailOpen(false)} />
    </DemoPhone>
  );
}

function BottomSheetDemo() {
  return (
    <div className="demo-center">
      <BottomSheet>
        <BottomSheet.Trigger><DemoButton>Open bottom sheet</DemoButton></BottomSheet.Trigger>
        <BottomSheet.Content>
          <BottomSheet.Header>
            <BottomSheet.Title>Choose a workspace</BottomSheet.Title>
            <BottomSheet.Description>Switch where your next note will be saved.</BottomSheet.Description>
          </BottomSheet.Header>
          <div className="sheet-options">
            {['Product', 'Personal', 'Research'].map((label, index) => <BottomSheet.Close key={label} className="sheet-option"><span className="sheet-option-mark">{label[0]}</span><span><strong>{label}</strong><small>{index + 3} collaborators</small></span>{index === 0 ? <Check size={17} /> : null}</BottomSheet.Close>)}
          </div>
        </BottomSheet.Content>
      </BottomSheet>
      <p className="demo-caption">Opens as a touch-first drawer with focus management and swipe dismissal.</p>
    </div>
  );
}

function ResponsiveDialogDemo() {
  return (
    <div className="demo-center">
      <ResponsiveDialog>
        <ResponsiveDialog.Trigger className="demo-button">Edit profile</ResponsiveDialog.Trigger>
        <ResponsiveDialog.Content>
          <ResponsiveDialog.Header>
            <ResponsiveDialog.Title>Edit profile</ResponsiveDialog.Title>
            <ResponsiveDialog.Description>This opens as a dialog here and a bottom sheet on smaller screens.</ResponsiveDialog.Description>
          </ResponsiveDialog.Header>
          <label className="demo-field"><span>Display name</span><input defaultValue="Alex Morgan" /></label>
          <div className="demo-dialog-actions">
            <ResponsiveDialog.Close className="demo-secondary-button">Cancel</ResponsiveDialog.Close>
            <ResponsiveDialog.Close className="demo-primary-button">Save changes</ResponsiveDialog.Close>
          </div>
        </ResponsiveDialog.Content>
      </ResponsiveDialog>
      <p className="demo-caption">Resize the browser to see the presentation change.</p>
    </div>
  );
}

function ActionSheetDemo() {
  return (
    <div className="demo-center">
      <ActionSheet>
        <ActionSheet.Trigger><DemoButton>Open actions</DemoButton></ActionSheet.Trigger>
        <ActionSheet.Content>
          <ActionSheet.Header>
            <ActionSheet.Title>Project actions</ActionSheet.Title>
            <ActionSheet.Description>Choose what to do with Mobile foundations.</ActionSheet.Description>
          </ActionSheet.Header>
          <ActionSheet.Group>
            <ActionSheet.Item><Share2 size={17} /> Share project</ActionSheet.Item>
            <ActionSheet.Item><MoreHorizontal size={17} /> More options</ActionSheet.Item>
            <ActionSheet.Item variant="destructive"><Trash2 size={17} /> Delete project</ActionSheet.Item>
          </ActionSheet.Group>
          <ActionSheet.Cancel>Cancel</ActionSheet.Cancel>
        </ActionSheet.Content>
      </ActionSheet>
      <p className="demo-caption">Grouped actions use comfortable, touch-sized targets.</p>
    </div>
  );
}

function NavigationBarDemo() {
  return (
    <DemoPhone className="demo-phone-short">
      <NavigationBar>
        <NavigationBar.Leading><NavigationBar.BackButton aria-label="Back"><ArrowLeft size={18} /></NavigationBar.BackButton></NavigationBar.Leading>
        <NavigationBar.Title>Project settings</NavigationBar.Title>
        <NavigationBar.Trailing><button className="demo-text-button">Done</button></NavigationBar.Trailing>
      </NavigationBar>
      <div className="demo-settings-body"><div /><div /><div /></div>
    </DemoPhone>
  );
}

const tabBarVariants: { value: TabBarVariant; label: string }[] = [
  { value: "default", label: "Default" },
  { value: "floating", label: "Floating" },
  { value: "plain", label: "Plain" },
];

function ListDemo() {
  const [soft, setSoft] = React.useState(true);
  return (
    <div className="tab-bar-demo" data-pwa-style={soft ? "soft" : undefined}>
      <fieldset className="demo-segmented" data-count="2">
        <legend className="sr-only">Style</legend>
        <label><input checked={!soft} name="list-style" onChange={() => setSoft(false)} type="radio" />Classic</label>
        <label><input checked={soft} name="list-style" onChange={() => setSoft(true)} type="radio" />Soft</label>
      </fieldset>
      <DemoPhone className="demo-phone-list">
        <List className="p-3">
          <List.Item description="3 unread updates" icon={<Bell />} onClick={() => undefined} title="Notifications" trailing="›" />
          <List.Item description="Name and photo" icon={<User />} onClick={() => undefined} title="Profile" trailing="›" />
          <List.Item description="Saved filters" icon={<Search />} onClick={() => undefined} title="Search" trailing="›" />
        </List>
      </DemoPhone>
    </div>
  );
}

function SideMenuDemo() {
  const [page, setPage] = React.useState("Home");
  return (
    <div className="tab-bar-demo">
      <DemoPhone className="demo-phone-tall">
        <SideMenu>
          <NavigationBar>
            <NavigationBar.Leading>
              <SideMenu.Trigger render={<NavigationBar.Action aria-label="Open menu"><Menu aria-hidden="true" className="size-5" /></NavigationBar.Action>} />
            </NavigationBar.Leading>
            <NavigationBar.Title>{page}</NavigationBar.Title>
          </NavigationBar>
          <p className="p-5 text-sm leading-6 text-muted-foreground">Tap the menu button, or drag from the left edge.</p>
          <SideMenu.Content>
            <SideMenu.Body>
              <SideMenu.Group>
                <SideMenu.Item active={page === "Home"} icon={<Home />} onClick={() => setPage("Home")} title="Home" />
                <SideMenu.Item active={page === "Search"} icon={<Search />} onClick={() => setPage("Search")} title="Search" />
              </SideMenu.Group>
            </SideMenu.Body>
            <SideMenu.Footer>
              <SideMenu.Group><SideMenu.Item active={page === "Profile"} icon={<User />} onClick={() => setPage("Profile")} title="Profile" /></SideMenu.Group>
            </SideMenu.Footer>
          </SideMenu.Content>
        </SideMenu>
      </DemoPhone>
    </div>
  );
}

function TabBarDemo() {
  const [active, setActive] = React.useState("Home");
  const [variant, setVariant] = React.useState<TabBarVariant>("floating");
  const items = [
    { label: "Home", icon: <Home size={20} /> },
    { label: "Search", icon: <Search size={20} /> },
    { label: "Updates", icon: <Bell size={20} />, badge: 3, badgeLabel: "3 unread updates" },
    { label: "Profile", icon: <User size={20} /> },
  ];
  return (
    <div className="tab-bar-demo">
      <fieldset className="demo-segmented">
        <legend className="sr-only">Tab bar variant</legend>
        {tabBarVariants.map((option) => (
          <label key={option.value}>
            <input checked={variant === option.value} name="tab-bar-variant" onChange={() => setVariant(option.value)} type="radio" value={option.value} />
            {option.label}
          </label>
        ))}
      </fieldset>
      <DemoPhone className="demo-phone-tall">
        <AppShell className="demo-app-shell">
          {/* A plain scroll view: the docs page already owns the main landmark. */}
          <div aria-label="Example content" className="min-h-0 flex-1 overflow-y-auto" data-pwa-scroll-view="" role="region" tabIndex={0}>
            <div className="tab-demo-feed">
              <strong>{active}</strong>
              {Array.from({ length: 9 }, (_, index) => <span key={index}>Row {index + 1}</span>)}
            </div>
          </div>
          <AppShell.Footer>
            <TabBar variant={variant}>{items.map((item) => <TabBar.Item key={item.label} icon={item.icon} label={item.label} badge={item.badge} badgeLabel={item.badgeLabel} active={active === item.label} onClick={() => setActive(item.label)} />)}</TabBar>
          </AppShell.Footer>
        </AppShell>
      </DemoPhone>
    </div>
  );
}

function KeyboardAvoidingViewDemo() {
  return (
    <DemoPhone className="demo-phone-tall composer-demo-phone">
      <KeyboardAvoidingView className="composer-demo">
        <div className="composer-thread">
          <span className="message received">Are the mobile components ready?</span>
          <span className="message sent">The first pass is. I’m checking keyboard behavior now.</span>
        </div>
        <div className="composer-bar">
          <label><span className="sr-only">Message</span><input placeholder="Write a message…" /></label>
          <button aria-label="Send message"><Send size={16} /></button>
        </div>
      </KeyboardAvoidingView>
    </DemoPhone>
  );
}

function InstallPromptDemo() {
  const [state, setState] = React.useState<"visible" | "installed" | "dismissed">("visible");

  if (state !== "visible") {
    return (
      <div className="demo-center">
        <p className="demo-caption">{state === "installed" ? "Install action selected." : "Prompt dismissed."}</p>
        <button className="demo-secondary-button" onClick={() => setState("visible")}>Show again</button>
      </div>
    );
  }

  return (
    <div className="prompt-demo">
      <InstallPrompt
        icon={<Download />}
        title="Install Field Notes"
        description="Open notes faster in a focused app window."
        onInstall={() => setState("installed")}
        onDismiss={() => setState("dismissed")}
      />
    </div>
  );
}

function UpdatePromptDemo() {
  const [updating, setUpdating] = React.useState(false);

  return (
    <div className="prompt-demo">
      <UpdatePrompt
        updating={updating}
        onUpdate={() => setUpdating(true)}
        onDismiss={() => setUpdating(false)}
      />
    </div>
  );
}

function OfflineBannerDemo() {
  const [visible, setVisible] = React.useState(true);

  return (
    <div className="offline-banner-demo">
      {visible ? <OfflineBanner action={<button onClick={() => setVisible(false)}>Retry</button>} /> : <p>Connection check requested.</p>}
      <div className="offline-banner-demo-body"><span /><span /><span /></div>
    </div>
  );
}

function ComponentDemo({ slug }: { slug: ComponentSlug }) {
  switch (slug) {
    case "pwa-provider": return <PWAProviderDemo />;
    case "app-shell": return <AppShellDemo />;
    case "safe-area": return <SafeAreaDemo />;
    case "pull-to-refresh": return <PullToRefreshDemo />;
    case "stack-navigator": return <StackNavigatorDemo />;
    case "list": return <ListDemo />;
    case "side-menu": return <SideMenuDemo />;
    case "bottom-sheet": return <BottomSheetDemo />;
    case "responsive-dialog": return <ResponsiveDialogDemo />;
    case "action-sheet": return <ActionSheetDemo />;
    case "navigation-bar": return <NavigationBarDemo />;
    case "tab-bar": return <TabBarDemo />;
    case "keyboard-avoiding-view": return <KeyboardAvoidingViewDemo />;
    case "install-prompt": return <InstallPromptDemo />;
    case "update-prompt": return <UpdatePromptDemo />;
    case "offline-banner": return <OfflineBannerDemo />;
  }
}

export function ExamplePanel({ slug, code }: { slug: ComponentSlug; code: string }) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview");
  return (
    <div className="example-panel">
      <div className="example-tabs" aria-label="Example view">
        <button type="button" aria-pressed={tab === "preview"} onClick={() => setTab("preview")}>Preview</button>
        <button type="button" aria-pressed={tab === "code"} onClick={() => setTab("code")}>Code</button>
      </div>
      <div className="example-content">
        {tab === "preview" ? <div className="example-preview"><ComponentDemo slug={slug} /></div> : <div><CodeBlock code={code} compact /></div>}
      </div>
    </div>
  );
}
