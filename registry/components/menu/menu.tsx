"use client";

import * as React from "react";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { ActionSheet } from "@/components/ui/action-sheet";
import { cn } from "@/lib/utils";

const SheetContext = React.createContext(false);
const compact = "(max-width: 639px)";

function subscribe(onChange: () => void) {
  const query = window.matchMedia(compact);
  query.addEventListener("change", onChange);
  return () => query.removeEventListener("change", onChange);
}

export type MenuProps = {
  children: React.ReactNode;
  mobileSheet?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
};

export function MenuRoot({ children, mobileSheet = false, ...props }: MenuProps) {
  const sheet = React.useSyncExternalStore(
    mobileSheet ? subscribe : () => () => {},
    () => mobileSheet && window.matchMedia(compact).matches,
    () => false,
  );
  return (
    <SheetContext.Provider value={sheet}>
      {sheet ? <ActionSheet {...props}>{children}</ActionSheet> : <BaseMenu.Root {...props}>{children}</BaseMenu.Root>}
    </SheetContext.Provider>
  );
}

export function MenuTrigger({ className, ...props }: React.ComponentPropsWithoutRef<"button">) {
  const Trigger = React.useContext(SheetContext) ? ActionSheet.Trigger : BaseMenu.Trigger;
  return <Trigger data-slot="menu-trigger" className={cn("min-h-11 min-w-11 cursor-pointer rounded-lg focus-visible:ring-2 focus-visible:ring-ring", className)} {...props} />;
}

export type MenuContentProps = {
  children: React.ReactNode;
  label: string;
  side?: "top" | "bottom";
  align?: "start" | "center" | "end";
  className?: string;
};

export function MenuContent({ label, children, side = "bottom", align = "start", className }: MenuContentProps) {
  if (React.useContext(SheetContext)) {
    return (
      <ActionSheet.Content className={className} aria-describedby={undefined}>
        <ActionSheet.Header><ActionSheet.Title>{label}</ActionSheet.Title></ActionSheet.Header>
        <ActionSheet.Group>{children}</ActionSheet.Group>
        <ActionSheet.Cancel>Cancel</ActionSheet.Cancel>
      </ActionSheet.Content>
    );
  }
  return (
    <BaseMenu.Portal>
      <BaseMenu.Positioner side={side} align={align} sideOffset={6} collisionPadding={8} className="z-50">
        <BaseMenu.Popup
          data-slot="menu-content"
          aria-label={label}
          className={cn(
            "w-56 max-w-[var(--available-width)] max-h-[var(--available-height)] origin-[var(--transform-origin)] overflow-y-auto overscroll-contain rounded-[var(--pwa-surface-radius,1rem)] border border-border/70 bg-background p-1 text-foreground shadow-lg outline-none",
            "transition duration-150 data-[starting-style]:scale-95 data-[ending-style]:scale-95 data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 motion-reduce:transition-none",
            className,
          )}
        >
          {children}
        </BaseMenu.Popup>
      </BaseMenu.Positioner>
    </BaseMenu.Portal>
  );
}

export type MenuItemProps = {
  children: React.ReactNode;
  variant?: "default" | "destructive";
  disabled?: boolean;
  closeOnSelect?: boolean;
  onSelect?: () => void;
  className?: string;
};

export function MenuItem({ onSelect, variant, closeOnSelect = true, className, ...props }: MenuItemProps) {
  if (React.useContext(SheetContext)) {
    return <ActionSheet.Item onClick={onSelect} variant={variant} closeOnSelect={closeOnSelect} className={className} {...props} />;
  }
  return (
    <BaseMenu.Item
      data-slot="menu-item"
      onClick={onSelect}
      closeOnClick={closeOnSelect}
      className={cn(
        "flex min-h-11 cursor-pointer items-center gap-3 rounded-xl px-3 py-2 text-sm font-medium outline-none select-none data-[highlighted]:bg-accent data-[disabled]:cursor-default data-[disabled]:opacity-45 [&>svg]:size-4 [&>svg]:shrink-0",
        variant === "destructive" && "text-destructive",
        className,
      )}
      {...props}
    />
  );
}

export function MenuSeparator() {
  return React.useContext(SheetContext)
    ? <hr className="border-2 border-muted" />
    : <BaseMenu.Separator data-slot="menu-separator" className="mx-2 my-1 h-px bg-border" />;
}

export const Menu = Object.assign(MenuRoot, { Trigger: MenuTrigger, Content: MenuContent, Item: MenuItem, Separator: MenuSeparator });
