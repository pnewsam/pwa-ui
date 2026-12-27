import * as React from "react";
import { BookOpen, ChevronRight, CircleDollarSign, MessageCircle, Users } from "lucide-react";
import Link from "next/link";

import { List } from "../../../../registry/components/list/list";
import { cn } from "@/lib/utils";
import { demoApps, type DemoAppId } from "@/lib/demo-apps";

const focusRing = "outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2";
const press = "transition-[background-color,scale] duration-150 active:scale-[0.98] motion-reduce:transition-none motion-reduce:active:scale-100 disabled:opacity-45 disabled:active:scale-100";
export const primaryButton = cn("type-body inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-[var(--pwa-control-radius,0.75rem)] bg-primary px-5 font-semibold text-primary-foreground", focusRing, press);
export const quietButton = cn("type-body inline-flex min-h-12 cursor-pointer items-center justify-center gap-2 rounded-[var(--pwa-control-radius,0.75rem)] bg-muted px-5 font-semibold text-foreground hover:bg-foreground/8", focusRing, press);
export const iconButton = cn("inline-flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full text-muted-foreground hover:bg-foreground/6 hover:text-foreground", focusRing, press);

export const demoAppIcons = { chat: MessageCircle, money: CircleDollarSign, social: Users } as const;

export function LargeTitle({ children, className, detail }: { children: React.ReactNode; className?: string; detail?: React.ReactNode }) {
  return (
    <div className={cn("px-5 pb-4 pt-5", className)}>
      <h1 className="type-title">{children}</h1>
      {detail ? <p className="type-secondary mt-1 text-muted-foreground">{detail}</p> : null}
    </div>
  );
}

export function Avatar({ name, color, className }: { name: string; color: string; className?: string }) {
  return (
    <span aria-hidden="true" className={cn("grid size-11 shrink-0 place-items-center rounded-full text-[1.0625rem] font-semibold leading-none text-white", className)} style={{ background: color }}>
      {name.slice(0, 1)}
    </span>
  );
}

/** Ways out of an app: the other examples, and the documentation. */
export function MoreExamples({ current }: { current: DemoAppId }) {
  return (
    <section>
      <h2 className="type-headline px-5 pb-1">More examples</h2>
      <List className="px-2">
        {demoApps.filter(({ id }) => id !== current).map(({ id, label, path }) => {
          const Icon = demoAppIcons[id];
          return <List.Item icon={<Icon />} key={id} render={<Link href={path} />} title={label} trailing={<ChevronRight aria-hidden="true" />} />;
        })}
        <List.Item icon={<BookOpen />} render={<Link href="/" />} title="Documentation" trailing={<ChevronRight aria-hidden="true" />} />
      </List>
    </section>
  );
}
