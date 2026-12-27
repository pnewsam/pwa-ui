import * as React from "react";
import { useRender } from "@base-ui/react/use-render";

import { cn } from "@/lib/utils";

export function ListRoot({ className, ...props }: React.ComponentPropsWithoutRef<"ul">) {
  return (
    // Safari drops list semantics when list-style is none, so state the role.
    <ul role="list" data-slot="list" className={cn("flex list-none flex-col gap-[var(--pwa-list-gap,0.5rem)] p-0", className)} {...props} />
  );
}

export type ListItemState = Record<string, never>;

export type ListItemProps = Omit<useRender.ComponentProps<"button", ListItemState>, "className" | "ref" | "title"> & {
  className?: string | ((state: ListItemState) => string | undefined);
  icon?: React.ReactNode;
  title: React.ReactNode;
  description?: React.ReactNode;
  trailing?: React.ReactNode;
  href?: string;
  ref?: React.Ref<HTMLElement>;
};

export function ListItem({ icon, title, description, trailing, href, render, ref, className, ...props }: ListItemProps) {
  const interactive = Boolean(render || href || props.onClick);
  const element = useRender<ListItemState, HTMLElement>({
    defaultTagName: href ? "a" : interactive ? "button" : "div",
    render,
    ref,
    props: {
      ...(interactive && !render && !href ? { type: "button" } : {}),
      ...(href ? { href } : {}),
      ...props,
      "data-slot": "list-item",
      className: cn(
        "flex min-h-[var(--pwa-list-item-height,4.5rem)] w-full items-center gap-3 rounded-[var(--pwa-surface-radius,1rem)] border-[length:var(--pwa-surface-border-width,1px)] border-border/70 bg-background px-[var(--pwa-list-item-padding,1rem)] py-2 text-left",
        interactive && "cursor-pointer outline-none transition-colors duration-150 ease-out hover:bg-accent/60 focus-visible:ring-2 focus-visible:ring-inset focus-visible:ring-ring active:bg-accent disabled:pointer-events-none disabled:opacity-45 motion-reduce:transition-none",
        typeof className === "function" ? className({}) : className,
      ),
      children: (
        <>
          {icon != null ? (
            <span data-slot="list-item-icon" className="grid size-[var(--pwa-list-icon-size,2.25rem)] shrink-0 place-items-center rounded-xl bg-[var(--pwa-list-icon-background,var(--muted))] text-xs font-medium [&>svg]:size-[var(--pwa-list-glyph-size,1.125rem)]">
              {icon}
            </span>
          ) : null}
          <span className="min-w-0 flex-1">
            <span data-slot="list-item-title" className="block truncate text-[length:var(--pwa-text-size,0.875rem)] font-[number:var(--pwa-text-weight,500)] leading-snug">{title}</span>
            {description != null ? <span data-slot="list-item-description" className="mt-0.5 block truncate text-[length:var(--pwa-text-size-secondary,0.75rem)] leading-snug text-muted-foreground">{description}</span> : null}
          </span>
          {trailing != null ? <span data-slot="list-item-trailing" className="flex shrink-0 items-center text-muted-foreground [&>svg]:size-4">{trailing}</span> : null}
        </>
      ),
    },
  });

  return <li>{element}</li>;
}

export const List = Object.assign(ListRoot, { Item: ListItem });
