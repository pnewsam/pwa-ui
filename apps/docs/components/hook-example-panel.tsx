"use client";

import * as React from "react";

import { CodeBlock } from "@/components/code-block";
import type { HookSlug } from "@/lib/hook-docs";
import { useNetworkStatus } from "../../../registry/hooks/use-network-status";
import { useScrollRestoration } from "../../../registry/hooks/use-scroll-restoration";

function NetworkStatusDemo() {
  const { status, isOnline } = useNetworkStatus();
  const values = [
    ["Browser hint", status],
    ["Online", isOnline === null ? "Unknown" : isOnline ? "Yes" : "No"],
  ];

  return <HookStatusDemo label="Current network status" values={values} note="This is a browser hint, not proof that a particular server is reachable." />;
}

function ScrollRestorationDemo() {
  const tabs = ["Feed", "Saved", "Profile"] as const;
  const [activeTab, setActiveTab] = React.useState<(typeof tabs)[number]>("Feed");
  const { ref } = useScrollRestoration(activeTab);

  return (
    <div className="w-full max-w-md overflow-hidden rounded-2xl border border-border bg-background shadow-sm">
      <div className="border-b border-border px-4 py-3">
        <span className="text-xs text-muted-foreground">Each view remembers its place</span>
        <strong className="mt-1 block text-sm">{activeTab}</strong>
      </div>
      <div className="h-56 overflow-y-auto p-3" ref={ref}>
        <div className="space-y-2">
          {Array.from({ length: 14 }, (_, index) => (
            <div className="rounded-xl bg-muted px-3 py-4 text-sm" key={`${activeTab}-${index}`}>
              {activeTab} item {index + 1}
            </div>
          ))}
        </div>
      </div>
      <div className="grid grid-cols-3 gap-1 border-t border-border p-2">
        {tabs.map((tab) => (
          <button
            aria-pressed={tab === activeTab}
            className="min-h-11 rounded-lg px-2 text-xs aria-pressed:bg-accent aria-pressed:text-foreground"
            key={tab}
            onClick={() => setActiveTab(tab)}
            type="button"
          >
            {tab}
          </button>
        ))}
      </div>
    </div>
  );
}

function HookStatusDemo({ label, values, note }: { label: string; values: string[][]; note: string }) {
  return (
    <div className="hook-demo hook-demo-wide">
      <span className="hook-demo-label">{label}</span>
      <div className="hook-demo-grid">
        {values.map(([name, value]) => <div key={name}><span>{name}</span><output>{value}</output></div>)}
      </div>
      <p>{note}</p>
    </div>
  );
}

function HookDemo({ slug }: { slug: HookSlug }) {
  switch (slug) {
    case "use-network-status": return <NetworkStatusDemo />;
    case "use-scroll-restoration": return <ScrollRestorationDemo />;
  }
}

export function HookExamplePanel({ slug, code }: { slug: HookSlug; code: string }) {
  const [tab, setTab] = React.useState<"preview" | "code">("preview");

  return (
    <div className="example-panel">
      <div className="example-tabs" aria-label="Example view">
        <button type="button" aria-pressed={tab === "preview"} onClick={() => setTab("preview")}>Preview</button>
        <button type="button" aria-pressed={tab === "code"} onClick={() => setTab("code")}>Code</button>
      </div>
      <div className="example-content">
        {tab === "preview" ? <div className="example-preview"><HookDemo slug={slug} /></div> : <CodeBlock code={code} compact />}
      </div>
    </div>
  );
}
