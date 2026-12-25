import { useEffectEvent, useLayoutEffect, useRef } from "react";

/**
 * Lifts a dropdown into the top layer (popover API) so scrolling containers such as tables cannot
 * clip it. Render the menu with popover="manual"; it opens under its trigger, or above when there
 * is no room, and closes when the page behind it scrolls or resizes.
 */
export function useFloatingMenu(active: boolean, close: () => void) {
  const ref = useRef<HTMLDivElement>(null);
  const dismiss = useEffectEvent(close);
  useLayoutEffect(() => {
    const menu = ref.current, anchor = menu?.parentElement;
    if (!active || !menu || !anchor) return;
    menu.showPopover();
    const box = anchor.getBoundingClientRect();
    Object.assign(menu.style, { position: "fixed", inset: "auto", margin: "0", minWidth: `${box.width}px` });
    const below = box.bottom + 6;
    const top = below + menu.offsetHeight <= window.innerHeight ? below : Math.max(8, box.top - menu.offsetHeight - 6);
    menu.style.top = `${top}px`;
    menu.style.left = `${Math.max(8, Math.min(box.left, window.innerWidth - menu.offsetWidth - 8))}px`;
    const selected = menu.querySelector<HTMLElement>(".on");
    if (selected) menu.scrollTop = selected.offsetTop - menu.clientHeight / 2;
    const onMove = (event: Event) => {
      if (!(event.target instanceof Node && menu.contains(event.target))) dismiss();
    };
    document.addEventListener("scroll", onMove, true);
    window.addEventListener("resize", onMove);
    return () => {
      document.removeEventListener("scroll", onMove, true);
      window.removeEventListener("resize", onMove);
    };
  }, [active]);
  return ref;
}
