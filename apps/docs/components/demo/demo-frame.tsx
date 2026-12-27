"use client";

import * as React from "react";

import { useNetworkStatus } from "../../../../registry/hooks/use-network-status";
import type { DemoAppId } from "@/lib/demo-apps";
import { UpdateExperience } from "./update-experience";

export type DemoStyle = "classic" | "soft";

/** The app fills a phone, and sits in a phone-sized frame on larger screens. */
export function DemoFrame({ app, style = "soft", sampleUpdate = false, onSampleUpdateDone, children }: {
  app: DemoAppId;
  style?: DemoStyle;
  sampleUpdate?: boolean;
  onSampleUpdateDone?: () => void;
  children: React.ReactNode;
}) {
  // Sheets render in a portal outside the frame, so the document carries the style and colors.
  React.useLayoutEffect(() => {
    const root = document.documentElement;
    root.dataset.demoApp = app;
    if (style === "soft") root.dataset.pwaStyle = "soft";
    return () => {
      delete root.dataset.demoApp;
      delete root.dataset.pwaStyle;
    };
  }, [app, style]);

  return (
    <div
      className="demo-app relative h-full w-full sm:h-[min(52rem,calc(100dvh-3rem))] sm:max-w-[27rem] sm:overflow-hidden sm:rounded-[2rem] sm:border sm:border-zinc-300 sm:shadow-[0_24px_80px_rgb(0_0_0/0.16)]"
      data-demo-app={app}
      data-pwa-style={style === "soft" ? "soft" : undefined}
      data-testid="demo-frame"
    >
      {children}
      <UpdateExperience onSampleDone={onSampleUpdateDone ?? (() => {})} sample={sampleUpdate} />
    </div>
  );
}

export function OfflineNotice() {
  const network = useNetworkStatus();
  if (network.status !== "offline") return null;
  return <p className="type-note flex min-h-11 items-center justify-center border-b border-border/70 bg-muted px-4 py-2 text-center text-muted-foreground" role="status">You’re offline. Everything here still works.</p>;
}
