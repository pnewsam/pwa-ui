import * as React from "react";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@/lib/utils";
import { TabBarIndicator } from "./tab-bar-indicator";

export type TabBarVariant = "default" | "floating" | "plain";

export type TabBarProps = React.ComponentPropsWithoutRef<"nav"> & {
  /**
   * "default" is a full-width bar. "floating" is an inset capsule and "plain"
   * has no surface; both overlay content inside AppShell.Footer.
   */
  variant?: TabBarVariant;
  /** "hidden" keeps labels available to assistive technology only. */
  labels?: "visible" | "hidden";
};

const overlayMargin = "mx-auto mb-[max(0px,calc(0.75rem-var(--pwa-safe-bottom,0px)))]";

const variantClassNames: Record<TabBarVariant, string> = {
  default: "min-h-[var(--pwa-tab-bar-height,4rem)] border-t border-border/70 bg-background/94 px-3 py-2 backdrop-blur-xl",
  floating: `${overlayMargin} w-fit max-w-[calc(100%-2rem)] auto-cols-[minmax(0,5.5rem)] rounded-full border border-border/70 bg-background/80 p-1 shadow-lg backdrop-blur-xl [@media(prefers-reduced-transparency:reduce)]:bg-background`,
  plain: `${overlayMargin} w-full max-w-sm px-4 pt-1`,
};

export function TabBarRoot({ variant = "default", labels = "visible", className, children, ...props }: TabBarProps) {
  return (
    <nav
      aria-label="Primary"
      data-slot="tab-bar"
      data-variant={variant}
      data-chrome={variant === "default" ? undefined : "overlay"}
      data-labels={labels}
      className={cn("group/tab-bar relative grid auto-cols-fr grid-flow-col items-center gap-1", variantClassNames[variant], className)}
      {...props}
    >
      <TabBarIndicator className="pointer-events-none absolute left-0 top-0 rounded-[0.625rem] bg-accent/55 transition-[transform,width] duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] group-data-[chrome=overlay]/tab-bar:rounded-full group-data-[chrome=overlay]/tab-bar:bg-foreground/8 motion-reduce:transition-none" />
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
      <span className="relative flex size-5 shrink-0 items-center justify-center group-data-[labels=hidden]/tab-bar:size-6 [&>svg]:size-full">
        {active && activeIcon != null ? activeIcon : icon}
        {badge != null ? (
          <span className="absolute -right-2.5 -top-1 min-w-4 rounded-full bg-destructive px-1 text-center text-[0.6rem] font-bold leading-4 text-white">
            <span aria-hidden={badgeLabel ? true : undefined}>{badge}</span>
            {badgeLabel ? <span className="sr-only">{badgeLabel}</span> : null}
          </span>
        ) : null}
      </span>
      <span className="max-w-full truncate text-[length:var(--pwa-tab-label-size,0.65rem)] font-medium leading-tight group-data-[labels=hidden]/tab-bar:sr-only">{label}</span>
    </>
  );
  const baseClassName = "relative flex min-h-12 min-w-[var(--pwa-touch-target,2.75rem)] cursor-pointer flex-col items-center justify-center gap-1 rounded-[0.625rem] px-2 py-1 text-muted-foreground outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent/70 hover:text-foreground focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:scale-[0.98] active:bg-accent data-[active]:bg-accent/55 data-[active]:text-foreground disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none motion-reduce:active:scale-100";
  const overlayClassName = "group-data-[chrome=overlay]/tab-bar:rounded-full group-data-[chrome=overlay]/tab-bar:data-[active]:bg-foreground/8 group-data-[indicator]/tab-bar:data-[active]:!bg-transparent group-data-[variant=floating]/tab-bar:min-h-13 group-data-[variant=floating]/tab-bar:py-1.5 group-data-[variant=plain]/tab-bar:w-18 group-data-[variant=plain]/tab-bar:justify-self-center group-data-[chrome=overlay]/tab-bar:group-data-[labels=hidden]/tab-bar:min-h-11";
  const classes = cn(baseClassName, overlayClassName, typeof className === "function" ? className({ active }) : className);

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
