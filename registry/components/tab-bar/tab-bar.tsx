import * as React from "react";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@/lib/utils";
import { TabBarIndicator } from "./tab-bar-indicator";

export type TabBarProps = React.ComponentPropsWithoutRef<"nav"> & {
  /** "hidden" keeps labels available to assistive technology only. */
  labels?: "visible" | "hidden";
};

/** A floating capsule. Inside AppShell.Footer it overlays the content. */
export function TabBarRoot({ labels = "visible", className, children, ...props }: TabBarProps) {
  return (
    <nav
      aria-label="Primary"
      data-slot="tab-bar"
      data-chrome="overlay"
      data-labels={labels}
      className={cn(
        "group/tab-bar relative mx-auto mb-[max(0px,calc(0.75rem-var(--pwa-safe-bottom,0px)))] grid w-fit max-w-[calc(100%-2rem)] auto-cols-[minmax(0,5.5rem)] grid-flow-col items-center gap-1 rounded-full border border-border/70 bg-background/80 p-1 shadow-lg backdrop-blur-xl [@media(prefers-reduced-transparency:reduce)]:bg-background",
        className,
      )}
      {...props}
    >
      <TabBarIndicator className="pointer-events-none absolute left-0 top-0 rounded-full bg-foreground/8 transition-[transform,width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none" />
      {children}
    </nav>
  );
}

export interface TabBarItemState extends Record<string, unknown> {
  active: boolean;
}

export type TabBarItemProps = Omit<useRender.ComponentProps<"button", TabBarItemState>, "children" | "className" | "ref"> & {
  className?: string | ((state: TabBarItemState) => string | undefined);
  icon: React.ReactNode;
  /** Replaces icon while the item is active, such as a filled version. */
  activeIcon?: React.ReactNode;
  label: string;
  active?: boolean;
  badge?: React.ReactNode;
  badgeLabel?: string;
  href?: string;
  ref?: React.Ref<HTMLElement>;
};

export function TabBarItem({ icon, activeIcon, label, active = false, badge, badgeLabel, href, render, ref, className, ...props }: TabBarItemProps) {
  const content = (
    <>
      {/* The label comes first so the text order matches the accessible name: label, then badge. */}
      <span className="max-w-full truncate text-[length:var(--pwa-tab-label-size,0.65rem)] font-medium leading-tight group-data-[labels=hidden]/tab-bar:sr-only">{label}</span>{" "}
      <span className="relative order-first flex size-5 shrink-0 items-center justify-center group-data-[labels=hidden]/tab-bar:size-6 [&>svg]:size-full">
        {active && activeIcon != null ? activeIcon : icon}
        {badge != null ? (
          <span className="absolute -right-2.5 -top-1 min-w-4 rounded-full bg-destructive px-1 text-center text-[0.6rem] font-bold leading-4 text-white">
            <span aria-hidden={badgeLabel ? true : undefined}>{badge}</span>
          </span>
        ) : null}
      </span>
    </>
  );
  const baseClassName = "relative flex min-h-13 group-data-[labels=hidden]/tab-bar:min-h-11 min-w-[var(--pwa-touch-target,2.75rem)] cursor-pointer flex-col items-center justify-center gap-1 rounded-full px-2 py-1.5 text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:scale-[0.98] active:bg-accent data-[active]:bg-foreground/8 group-data-[indicator]/tab-bar:data-[active]:!bg-transparent data-[active]:text-foreground disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none motion-reduce:active:scale-100";
  const classes = cn(baseClassName, typeof className === "function" ? className({ active }) : className);

  return useRender<TabBarItemState, HTMLElement>({
    defaultTagName: href ? "a" : "button",
    render,
    ref,
    state: { active },
    props: {
      ...(render || href ? {} : { type: "button" }),
      ...(href ? { href } : {}),
      ...props,
      "aria-label": props["aria-label"] ?? (badgeLabel ? `${label}, ${badgeLabel}` : undefined),
      "aria-current": active ? "page" : undefined,
      "data-slot": "tab-bar-item",
      className: classes,
      children: content,
    },
  });
}

export const TabBar = Object.assign(TabBarRoot, { Item: TabBarItem });
