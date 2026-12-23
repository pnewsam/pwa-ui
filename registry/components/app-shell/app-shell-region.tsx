"use client";

import * as React from "react";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

export type AppShellRegionProps = React.ComponentPropsWithoutRef<"div"> & {
  as: "header" | "footer";
};

/**
 * Publishes the region's rendered height on its AppShell. Scroll views use it
 * to clear chrome that overlays them. This lives in its own client module so
 * AppShell's compound parts stay usable from server components.
 */
export function AppShellRegion({ as: Element, ...props }: AppShellRegionProps) {
  const ref = React.useRef<HTMLElement>(null);

  useIsomorphicLayoutEffect(() => {
    const region = ref.current;
    const shell = region?.closest<HTMLElement>('[data-slot="app-shell"]');
    if (!region || !shell) return;

    const property = `--pwa-app-${Element}-height`;
    const publish = () => shell.style.setProperty(property, `${region.offsetHeight}px`);
    const observer = new ResizeObserver(publish);

    publish();
    observer.observe(region, { box: "border-box" });
    return () => {
      observer.disconnect();
      shell.style.removeProperty(property);
    };
  }, [Element]);

  return <Element {...props} ref={ref} />;
}
