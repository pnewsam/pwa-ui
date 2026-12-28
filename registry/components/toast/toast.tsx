"use client";

import * as React from "react";
import { Toast as BaseToast } from "@base-ui/react/toast";
import { cn } from "@/lib/utils";

const tones = {
  success: ["✓", "bg-emerald-100 text-emerald-800"],
  error: ["×", "bg-red-100 text-red-800"],
  warning: ["!", "bg-amber-100 text-amber-900"],
  info: ["i", "bg-blue-100 text-blue-800"],
} as const;

export type ToastVariant = keyof typeof tones;
export const useToast = BaseToast.useToastManager;

export type ToastProviderProps = BaseToast.Provider.Props & {
  aboveTabBar?: boolean;
  viewportClassName?: string;
};

export function ToastProvider({ children, aboveTabBar, viewportClassName, limit = 3, ...props }: ToastProviderProps) {
  return (
    <BaseToast.Provider limit={limit} {...props}>
      {children}
      <ToastViewport aboveTabBar={aboveTabBar} viewportClassName={viewportClassName} />
    </BaseToast.Provider>
  );
}

function ToastViewport({ aboveTabBar, viewportClassName }: Pick<ToastProviderProps, "aboveTabBar" | "viewportClassName">) {
  const { toasts, close } = useToast();
  return (
    <BaseToast.Portal>
      <BaseToast.Viewport
        data-slot="toast-viewport"
        className={cn(
          "pointer-events-none fixed inset-x-0 z-[60] mx-auto flex max-h-[70dvh] max-w-md flex-col-reverse gap-2 px-4 outline-none",
          "bottom-[calc(1rem+var(--pwa-safe-bottom,env(safe-area-inset-bottom,0px))+var(--pwa-keyboard-height,0px))]",
          aboveTabBar && "mb-[var(--pwa-tab-bar-height,4rem)]",
          viewportClassName,
        )}
      >
        {toasts.map((toast) => {
          const variant = toast.type && Object.hasOwn(tones, toast.type) ? toast.type as ToastVariant : "info";
          const [symbol, color] = tones[variant];
          return (
            <BaseToast.Root
              key={toast.id}
              toast={toast}
              data-slot="toast"
              swipeDirection={["left", "right"]}
              className="pointer-events-auto flex shrink-0 touch-pan-y items-center gap-2 rounded-[var(--pwa-surface-radius,1rem)] border border-border/70 bg-background py-2 pr-1 pl-4 text-foreground shadow-lg transition-opacity data-[starting-style]:opacity-0 data-[ending-style]:opacity-0 data-[limited]:hidden motion-reduce:transition-none"
              style={{ transform: "translateX(var(--toast-swipe-movement-x, 0px))" }}
            >
              <span aria-hidden className={cn("grid size-6 shrink-0 place-items-center rounded-full text-sm font-bold", color)}>{symbol}</span>
              <BaseToast.Content className="min-w-0 flex-1 text-sm wrap-anywhere">
                <BaseToast.Title className="font-semibold"><span className="sr-only">{variant}: </span>{toast.title}</BaseToast.Title>
                <BaseToast.Description className="text-muted-foreground" />
              </BaseToast.Content>
              <BaseToast.Action onClick={() => close(toast.id)} className="min-h-11 cursor-pointer px-2 text-sm font-semibold text-primary" />
              <BaseToast.Close aria-label="Dismiss notification" className="size-11 shrink-0 cursor-pointer rounded-full text-xl text-muted-foreground hover:bg-accent">×</BaseToast.Close>
            </BaseToast.Root>
          );
        })}
      </BaseToast.Viewport>
    </BaseToast.Portal>
  );
}

export const Toast = { Provider: ToastProvider, useToast };
