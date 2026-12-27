const registryUrl = "https://pwaui.com/r";

export const hookDocs = [
  {
    slug: "use-network-status",
    name: "useNetworkStatus",
    summary: "Subscribe to the browser's online and offline connectivity hint.",
    description: "useNetworkStatus provides a small SSR-safe wrapper around navigator.onLine and its change events while preserving an honest unknown state during server rendering.",
    install: `pnpm dlx shadcn@latest add ${registryUrl}/use-network-status.json`,
    usage: `"use client"

import { useNetworkStatus } from "@/hooks/use-network-status"

export function NetworkStatus() {
  const { status } = useNetworkStatus()

  return <p>Network: {status}</p>
}`,
    returns: [
      { name: "status", description: "unknown during server rendering, then online or offline in the browser." },
      { name: "isOnline", description: "null while unknown, otherwise the boolean browser hint." },
    ],
    notes: [
      "The browser signal does not prove that your API or the public internet is reachable.",
      "Use it to explain likely connectivity trouble, not to permanently disable user actions.",
      "A real request remains the authoritative test for whether a particular service can be reached.",
    ],
  },
  {
    slug: "use-scroll-restoration",
    name: "useScrollRestoration",
    summary: "Preserve each tab, route, or stack entry's scroll position by consumer-owned key.",
    description: "useScrollRestoration gives any element-backed scroll viewport stateful, native-like return behavior without coupling the view to a router or browser history.",
    install: `pnpm dlx shadcn@latest add ${registryUrl}/use-scroll-restoration.json`,
    usage: `"use client"

import { AppShell } from "@/components/ui/app-shell"
import { TabBar } from "@/components/ui/tab-bar"
import { useScrollRestoration } from "@/hooks/use-scroll-restoration"
import { Bookmark, Home, User } from "lucide-react"
import * as React from "react"

const tabs = [
  { label: "Feed", icon: <Home /> },
  { label: "Saved", icon: <Bookmark /> },
  { label: "Profile", icon: <User /> },
] as const

export function TabbedScreen() {
  const [activeTab, setActiveTab] = React.useState<(typeof tabs)[number]["label"]>("Feed")
  const scroll = useScrollRestoration(activeTab)

  return (
    <AppShell>
      <AppShell.Main className="overflow-hidden">
        <div ref={scroll.ref} data-pwa-scroll-view="" className="h-full overflow-y-auto">
          <TabContent tab={activeTab} />
        </div>
      </AppShell.Main>
      <AppShell.Footer>
        <TabBar>
          {tabs.map(({ label, icon }) => (
            <TabBar.Item
              active={label === activeTab}
              icon={icon}
              key={label}
              label={label}
              onClick={() => setActiveTab(label)}
            />
          ))}
        </TabBar>
      </AppShell.Footer>
    </AppShell>
  )
}`,
    returns: [
      { name: "ref", description: "Callback ref for the element that owns scrolling; changing the key saves the old position and restores the new one." },
      { name: "save()", description: "Immediately records the current position for the active key." },
      { name: "clear(key?)", description: "Clears one stored position, or every PWA UI scroll position when no key is supplied." },
    ],
    notes: [
      "Memory storage is shared across mounted hook instances; choose session storage when positions should survive a reload in the same browser tab.",
      "For a small number of inexpensive views, keeping every tab mounted and toggling visibility also preserves DOM state and can be simpler. Use this hook when views unmount, share one scroller, or are expensive to retain.",
      "The hook retries for late content for up to two seconds and stops as soon as the user scrolls.",
      "Document-level history navigation remains the browser's responsibility through history.scrollRestoration; virtualized lists should use their virtualizer's own restoration API.",
    ],
  },
] as const;

export type HookDoc = (typeof hookDocs)[number];
export type HookSlug = HookDoc["slug"];

export function getHookDoc(slug: string) {
  return hookDocs.find((hook) => hook.slug === slug);
}
