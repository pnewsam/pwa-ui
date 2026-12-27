"use client";

import * as React from "react";
import { Drawer } from "@base-ui/react/drawer";

import { cn } from "@/lib/utils";
import { List, type ListItemProps } from "@/components/ui/list";

type SideMenuContextValue = {
  close: () => void;
  containerRef: React.RefObject<HTMLDivElement | null>;
};

const SideMenuContext = React.createContext<SideMenuContextValue | null>(null);

function useSideMenuContext(part: string) {
  const context = React.useContext(SideMenuContext);
  if (!context) throw new Error(`${part} must be used within SideMenu.`);
  return context;
}

export type SideMenuProps = Pick<Drawer.Root.Props, "open" | "defaultOpen" | "onOpenChange" | "onOpenChangeComplete"> & {
  /** Open with a swipe from the left edge. Turn it off where that swipe means "back". */
  edgeSwipe?: boolean;
  className?: string;
  children?: React.ReactNode;
};

/** Wraps the app and fills its parent. The menu slides over whatever is inside. */
export function SideMenuRoot({ edgeSwipe = true, className, children, ...props }: SideMenuProps) {
  const actionsRef = React.useRef<Drawer.Root.Actions | null>(null);
  const containerRef = React.useRef<HTMLDivElement>(null);
  const context = React.useMemo<SideMenuContextValue>(
    () => ({ close: () => actionsRef.current?.close(), containerRef }),
    [],
  );

  return (
    <Drawer.Root actionsRef={actionsRef} swipeDirection="left" {...props}>
      <SideMenuContext.Provider value={context}>
        <div
          ref={containerRef}
          data-slot="side-menu"
          className={cn("relative isolate h-full min-h-0 w-full overflow-clip bg-background text-foreground [--side-menu-width:var(--pwa-side-menu-width,min(85%,20rem))]", className)}
        >
          {children}
          {/* Leaves the header and bottom bar free, so edge controls keep their taps. */}
          <Drawer.SwipeArea
            data-slot="side-menu-swipe-area"
            disabled={!edgeSwipe}
            className="absolute bottom-[calc(var(--pwa-tab-bar-height,4rem)+var(--pwa-safe-bottom,0px))] left-0 top-[calc(var(--pwa-navigation-bar-height,3.5rem)+var(--pwa-safe-top,0px))] z-20 w-5"
          />
        </div>
      </SideMenuContext.Provider>
    </Drawer.Root>
  );
}

export function SideMenuTrigger(props: Drawer.Trigger.Props) {
  return <Drawer.Trigger data-slot="side-menu-trigger" {...props} />;
}

export type SideMenuContentProps = Omit<Drawer.Popup.Props, "className" | "style"> & {
  className?: string;
  /** Label for the close button, which is visible only with keyboard focus. */
  closeLabel?: string;
  style?: React.CSSProperties;
};

export function SideMenuContent({ className, closeLabel = "Close menu", children, style, ...props }: SideMenuContentProps) {
  const { containerRef } = useSideMenuContext("SideMenu.Content");

  return (
    <Drawer.Portal container={containerRef}>
      <Drawer.Backdrop
        data-slot="side-menu-backdrop"
        className="absolute inset-0 z-30 bg-[rgb(0_0_0/var(--pwa-backdrop-opacity,0.48))] opacity-[calc(1-var(--drawer-swipe-progress,0))] backdrop-blur-[var(--pwa-backdrop-blur,2px)] transition-opacity duration-300 data-[ending-style]:opacity-0 data-[starting-style]:opacity-0 data-[swiping]:duration-0 motion-reduce:transition-none"
      />
      <Drawer.Viewport data-slot="side-menu-viewport" className="pointer-events-none absolute inset-0 z-40">
        <Drawer.Popup
          aria-label="Menu"
          data-slot="side-menu-content"
          className={cn(
            "pointer-events-auto absolute inset-y-0 left-0 flex w-[var(--side-menu-width)] flex-col bg-background text-foreground outline-none",
            "pb-[var(--pwa-safe-bottom,env(safe-area-inset-bottom,0px))] pl-[var(--pwa-safe-left,env(safe-area-inset-left,0px))] pt-[var(--pwa-safe-top,env(safe-area-inset-top,0px))]",
            // Keep every position in `transform`: Base UI freezes that property during a swipe, so the
            // menu slides on from where it was released.
            "[transform:translateX(var(--drawer-swipe-movement-x,0px))] data-[ending-style]:[transform:translateX(-100%)] [&[data-starting-style]:not([data-swiping])]:[transform:translateX(-100%)]",
            "transition-transform duration-300 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none",
            // Covers the edge if the menu is dragged slightly past fully open.
            "before:absolute before:inset-y-0 before:right-full before:w-16 before:bg-background",
            // Menu rows stay compact and borderless in every style.
            "[--pwa-list-gap:0px] [--pwa-list-glyph-size:1.25rem] [--pwa-list-icon-background:transparent] [--pwa-list-icon-size:1.75rem] [--pwa-list-item-height:2.75rem] [--pwa-list-item-padding:0.75rem] [--pwa-surface-border-width:0px] [--pwa-surface-radius:0.875rem]",
            "rounded-r-[var(--pwa-side-menu-radius,0px)] shadow-[18px_0_60px_rgb(0_0_0/0.18)]",
            className,
          )}
          style={style}
          {...props}
        >
          {children}
          <Drawer.Close className="sr-only bg-background text-sm font-medium outline-none focus-visible:not-sr-only focus-visible:absolute focus-visible:bottom-3 focus-visible:right-3 focus-visible:rounded-lg focus-visible:px-3 focus-visible:py-2 focus-visible:ring-2 focus-visible:ring-ring">
            {closeLabel}
          </Drawer.Close>
        </Drawer.Popup>
      </Drawer.Viewport>
    </Drawer.Portal>
  );
}

export function SideMenuHeader({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return <div data-slot="side-menu-header" className={cn("shrink-0 px-3 pb-2 pt-3", className)} {...props} />;
}

export function SideMenuBody({ className, ...props }: React.ComponentPropsWithoutRef<"nav">) {
  return <nav aria-label="Main" data-slot="side-menu-body" className={cn("min-h-0 flex-1 space-y-7 overflow-y-auto overscroll-contain px-3 py-2", className)} {...props} />;
}

export function SideMenuFooter({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return <div data-slot="side-menu-footer" className={cn("shrink-0 px-3 pb-3 pt-2", className)} {...props} />;
}

export type SideMenuGroupProps = React.ComponentPropsWithoutRef<"ul"> & {
  label?: string;
};

export function SideMenuGroup({ label, children, ...props }: SideMenuGroupProps) {
  const labelId = React.useId();
  return (
    <div data-slot="side-menu-group">
      {label ? <p id={labelId} className="px-3 pb-1.5 text-[length:var(--pwa-text-size-secondary,0.75rem)] text-muted-foreground">{label}</p> : null}
      <List aria-labelledby={label ? labelId : undefined} {...props}>{children}</List>
    </div>
  );
}

export type SideMenuItemProps = Omit<ListItemProps, "className"> & {
  active?: boolean;
  className?: string;
  /** Keep the menu open after choosing this item. */
  keepOpen?: boolean;
};

export function SideMenuItem({ active = false, className, keepOpen = false, onClick, ...props }: SideMenuItemProps) {
  const { close } = useSideMenuContext("SideMenu.Item");
  return (
    <List.Item
      aria-current={active ? "page" : undefined}
      className={cn("aria-[current=page]:bg-foreground/8 aria-[current=page]:[--pwa-text-weight:600]", className)}
      onClick={(event) => {
        onClick?.(event);
        if (!keepOpen && !event.defaultPrevented) close();
      }}
      {...props}
    />
  );
}

export function SideMenuClose(props: Drawer.Close.Props) {
  return <Drawer.Close data-slot="side-menu-close" {...props} />;
}

export const SideMenu = Object.assign(SideMenuRoot, {
  Trigger: SideMenuTrigger,
  Content: SideMenuContent,
  Header: SideMenuHeader,
  Body: SideMenuBody,
  Group: SideMenuGroup,
  Item: SideMenuItem,
  Footer: SideMenuFooter,
  Close: SideMenuClose,
});
