"use client";

import * as React from "react";

const useIsomorphicLayoutEffect = typeof window === "undefined" ? React.useEffect : React.useLayoutEffect;

/**
 * Slides one highlight to the active TabBar item. It reads the rendered items,
 * so it works with buttons and router links alike. Until it has measured them,
 * and without JavaScript, the active item shows its own background instead.
 */
export function TabBarIndicator({ className }: { className?: string }) {
  const ref = React.useRef<HTMLSpanElement>(null);

  useIsomorphicLayoutEffect(() => {
    const indicator = ref.current;
    const bar = indicator?.parentElement;
    if (!indicator || !bar) return;

    const place = () => {
      const item = bar.querySelector<HTMLElement>('[data-slot="tab-bar-item"][data-active]');
      bar.toggleAttribute("data-indicator", Boolean(item));
      indicator.hidden = !item;
      if (!item) return;

      // Appear in place; only slide from a previous tab.
      const appearing = !indicator.style.width;
      if (appearing) indicator.style.transition = "none";
      indicator.style.width = `${item.offsetWidth}px`;
      indicator.style.height = `${item.offsetHeight}px`;
      indicator.style.transform = `translate(${item.offsetLeft}px, ${item.offsetTop}px)`;
      if (appearing) {
        void indicator.offsetWidth;
        indicator.style.transition = "";
      }
    };

    const resize = new ResizeObserver(place);
    const mutation = new MutationObserver(place);
    place();
    resize.observe(bar);
    mutation.observe(bar, { attributeFilter: ["data-active", "data-variant", "data-labels"], childList: true, subtree: true });
    return () => {
      resize.disconnect();
      mutation.disconnect();
      bar.removeAttribute("data-indicator");
    };
  }, []);

  return <span aria-hidden="true" className={className} data-slot="tab-bar-indicator" hidden ref={ref} />;
}
