import * as React from "react";

import { cn } from "@/lib/utils";
import { AppShellRegion } from "./app-shell-region";

// Fades content out beneath chrome that overlays it (NavigationBar and TabBar variants other than "default").
const edgeFade = "has-data-[chrome=overlay]:before:pointer-events-none has-data-[chrome=overlay]:before:absolute has-data-[chrome=overlay]:before:inset-x-0 has-data-[chrome=overlay]:before:-z-10 has-data-[chrome=overlay]:before:from-background has-data-[chrome=overlay]:before:from-50% has-data-[chrome=overlay]:before:to-transparent";

export function AppShellRoot({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return (
    <div
      data-slot="app-shell"
      className={cn(
        "isolate flex h-[var(--pwa-viewport-height,100dvh)] min-h-0 w-full flex-col overflow-hidden bg-background text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export function AppShellHeader({ className, style, ...props }: React.ComponentPropsWithoutRef<"header">) {
  return (
    <AppShellRegion
      as="header"
      data-slot="app-shell-header"
      className={cn("z-20 shrink-0", edgeFade, "has-data-[chrome=overlay]:before:-bottom-4 has-data-[chrome=overlay]:before:top-0 has-data-[chrome=overlay]:before:bg-linear-to-b", className)}
      style={{ paddingTop: "var(--pwa-safe-top, env(safe-area-inset-top, 0px))", ...style }}
      {...props}
    />
  );
}

export function AppShellMain({ className, ...props }: React.ComponentPropsWithoutRef<"main">) {
  return (
    <main
      data-slot="app-shell-main"
      data-pwa-scroll-view=""
      className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain", className)}
      {...props}
    />
  );
}

export type AppShellFooterProps = React.ComponentPropsWithoutRef<"footer"> & {
  keyboardBehavior?: "none" | "hide";
};

export function AppShellFooter({
  className,
  keyboardBehavior = "none",
  style,
  ...props
}: AppShellFooterProps) {
  return (
    <AppShellRegion
      as="footer"
      data-slot="app-shell-footer"
      data-keyboard-behavior={keyboardBehavior}
      className={cn("z-20 shrink-0", edgeFade, "has-data-[chrome=overlay]:before:-top-4 has-data-[chrome=overlay]:before:bottom-0 has-data-[chrome=overlay]:before:bg-linear-to-t", className)}
      style={{ paddingBottom: "var(--pwa-safe-bottom, env(safe-area-inset-bottom, 0px))", ...style }}
      {...props}
    />
  );
}

export const AppShell = Object.assign(AppShellRoot, {
  Header: AppShellHeader,
  Main: AppShellMain,
  Footer: AppShellFooter,
});
