import * as React from "react";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@/lib/utils";

export type NavigationBarVariant = "default" | "plain";

export type NavigationBarProps = React.ComponentPropsWithoutRef<"nav"> & {
  /** "default" is a full-width bar. "plain" drops the bar and overlays content inside AppShell.Header. */
  variant?: NavigationBarVariant;
};

export function NavigationBarRoot({ variant = "default", className, ...props }: NavigationBarProps) {
  return (
    <nav
      aria-label="Page navigation"
      data-slot="navigation-bar"
      data-variant={variant}
      data-chrome={variant === "default" ? undefined : "overlay"}
      className={cn(
        "group/navigation-bar grid min-h-[var(--pwa-navigation-bar-height,3.5rem)] grid-cols-[minmax(2.75rem,1fr)_minmax(0,auto)_minmax(2.75rem,1fr)] items-center px-2.5",
        variant === "default" && "border-b border-border/70 bg-background/94 backdrop-blur-xl",
        variant === "plain" && "px-4",
        className,
      )}
      {...props}
    />
  );
}

export function NavigationBarLeading({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return <div data-slot="navigation-bar-leading" className={cn("flex min-w-0 items-center gap-1 justify-self-start", className)} {...props} />;
}

export function NavigationBarTitle({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return <div data-slot="navigation-bar-title" className={cn("max-w-[min(60vw,22rem)] truncate text-center text-[length:var(--pwa-title-size,0.95rem)] font-medium tracking-[-0.015em]", className)} {...props} />;
}

export function NavigationBarTrailing({ className, ...props }: React.ComponentPropsWithoutRef<"div">) {
  return <div data-slot="navigation-bar-trailing" className={cn("flex min-w-0 items-center gap-1 justify-self-end", className)} {...props} />;
}

export type NavigationBarActionState = Record<string, never>;

export type NavigationBarActionProps = Omit<useRender.ComponentProps<"button", NavigationBarActionState>, "className" | "ref"> & {
  className?: string | ((state: NavigationBarActionState) => string | undefined);
  ref?: React.Ref<HTMLElement>;
};

const actionClassName = "inline-flex min-h-11 min-w-11 cursor-pointer items-center justify-center gap-1 rounded-[0.625rem] text-sm font-medium outline-none transition-[background-color,color,transform] duration-150 ease-out hover:bg-accent focus-visible:ring-2 focus-visible:ring-ring active:scale-[0.97] active:bg-accent/80 disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none motion-reduce:active:scale-100";
// Without a bar behind them, controls carry their own surface.
const plainActionClassName = "group-data-[variant=plain]/navigation-bar:rounded-full group-data-[variant=plain]/navigation-bar:border group-data-[variant=plain]/navigation-bar:border-border/70 group-data-[variant=plain]/navigation-bar:bg-background/80 group-data-[variant=plain]/navigation-bar:shadow-sm group-data-[variant=plain]/navigation-bar:backdrop-blur-xl group-data-[variant=plain]/navigation-bar:hover:bg-accent [@media(prefers-reduced-transparency:reduce)]:group-data-[variant=plain]/navigation-bar:bg-background";

export function NavigationBarAction({ className, render, ref, ...props }: NavigationBarActionProps) {
  return useRender<NavigationBarActionState, HTMLElement>({
    defaultTagName: "button",
    render,
    ref,
    props: {
      ...(render ? {} : { type: "button" }),
      "data-slot": "navigation-bar-action",
      ...props,
      className: cn(actionClassName, plainActionClassName, typeof className === "function" ? className({}) : className),
    },
  });
}

export type NavigationBarBackButtonState = NavigationBarActionState;
export type NavigationBarBackButtonProps = NavigationBarActionProps;

export function NavigationBarBackButton({ children, ...props }: NavigationBarBackButtonProps) {
  return (
    <NavigationBarAction
      {...props}
      aria-label={props["aria-label"] ?? (children == null ? "Back" : undefined)}
      data-slot="navigation-bar-back-button"
    >
      {children ?? (
        <svg aria-hidden="true" className="size-5 rtl:-scale-x-100" fill="none" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" viewBox="0 0 24 24">
          <path d="m15 18-6-6 6-6" />
        </svg>
      )}
    </NavigationBarAction>
  );
}

export const NavigationBar = Object.assign(NavigationBarRoot, {
  Leading: NavigationBarLeading,
  Title: NavigationBarTitle,
  Trailing: NavigationBarTrailing,
  Action: NavigationBarAction,
  BackButton: NavigationBarBackButton,
});
