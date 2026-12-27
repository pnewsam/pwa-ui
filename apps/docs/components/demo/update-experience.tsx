"use client";

import * as React from "react";
import { LoaderCircle } from "lucide-react";

import { UpdatePrompt } from "../../../../registry/components/update-prompt/update-prompt";
import { useServiceWorkerUpdate } from "../../../../registry/hooks/use-service-worker-update";

const updatePosition = "absolute inset-x-3 bottom-[calc(var(--pwa-tab-bar-height,4rem)+var(--pwa-safe-bottom,0px)+0.75rem)] z-40";

/** The demo app is always current, so "Check for updates" shows what a waiting update looks like. */
function SampleUpdate({ onDone }: { onDone: () => void }) {
  const [updating, setUpdating] = React.useState(false);

  React.useEffect(() => {
    if (!updating) return;
    const timer = setTimeout(onDone, 1400);
    return () => clearTimeout(timer);
  }, [onDone, updating]);

  return <UpdatePrompt onDismiss={onDone} onUpdate={() => setUpdating(true)} updating={updating} />;
}

/** Offers a real update when one is waiting, or a sample when asked. */
export function UpdateExperience({ sample, onSampleDone }: { sample: boolean; onSampleDone: () => void }) {
  const update = useServiceWorkerUpdate({ scope: "/", checkOnMount: true });
  const [phase, setPhase] = React.useState<"idle" | "applying" | "handoff">("idle");
  const startedAtRef = React.useRef(0);
  const handoffTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);
  const reloadTimerRef = React.useRef<ReturnType<typeof setTimeout> | null>(null);

  React.useEffect(() => () => {
    if (handoffTimerRef.current) clearTimeout(handoffTimerRef.current);
    if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
  }, []);

  React.useEffect(() => {
    if (phase === "idle" || update.status !== "updated") return;
    const elapsed = performance.now() - startedAtRef.current;
    reloadTimerRef.current = setTimeout(() => window.location.reload(), Math.max(0, 900 - elapsed));
    return () => {
      if (reloadTimerRef.current) clearTimeout(reloadTimerRef.current);
    };
  }, [phase, update.status]);

  function applyUpdate() {
    if (phase !== "idle") return;
    startedAtRef.current = performance.now();
    setPhase("applying");
    if (!update.applyUpdate()) {
      setPhase("idle");
      return;
    }
    handoffTimerRef.current = setTimeout(() => setPhase("handoff"), 420);
  }

  if (phase === "handoff") {
    return (
      <div className="absolute inset-0 z-[60] grid place-items-center bg-background px-8 text-center" data-testid="update-handoff" role="status" aria-live="polite">
        <div>
          <LoaderCircle aria-hidden="true" className="mx-auto size-7 animate-spin text-muted-foreground motion-reduce:animate-none" />
          <p className="mt-4 text-base font-medium">Updating PWA UI</p>
          <p className="mt-1 text-sm text-muted-foreground">Reopening with the latest version…</p>
        </div>
      </div>
    );
  }

  if (update.status !== "waiting" && update.status !== "activating" && phase === "idle") {
    return sample ? <div className={updatePosition}><SampleUpdate onDone={onSampleDone} /></div> : null;
  }
  return (
    <div className={updatePosition}>
      <UpdatePrompt updating={phase === "applying" || update.status === "activating"} onUpdate={applyUpdate} />
    </div>
  );
}
