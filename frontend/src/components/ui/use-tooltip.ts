"use client";
import { useEffect, useRef, useState } from "react";

const DELAY_MS = 150;
const GAP = 8;

type Tip = { target: HTMLElement; text: string };

/** The element whose tooltip applies to `node`, if it has one that should currently show. */
function tooltipTarget(node: EventTarget | null) {
  const target = node instanceof Element ? node.closest<HTMLElement>("[data-tooltip]") : null;
  // Sidebar entries only need a tooltip while their label is hidden.
  if (target?.hasAttribute("data-tooltip-mini") && !document.documentElement.hasAttribute("data-sidebar-mini")) return null;
  return target;
}

/** Centres the bubble above the target (or to its right), flipping and clamping to stay on screen. */
function place(bubble: HTMLElement, target: HTMLElement) {
  const t = target.getBoundingClientRect();
  const { offsetWidth: w, offsetHeight: h } = bubble;
  let x = t.left + (t.width - w) / 2;
  let y = t.top - h - GAP;
  if (target.dataset.tooltipSide === "right") {
    x = t.right + GAP;
    y = t.top + (t.height - h) / 2;
  } else if (y < GAP) y = t.bottom + GAP;
  bubble.style.left = `${Math.max(GAP, Math.min(x, window.innerWidth - w - GAP))}px`;
  bubble.style.top = `${Math.max(GAP, Math.min(y, window.innerHeight - h - GAP))}px`;
}

/** One delegated listener set serves every `data-tooltip` element in the app. */
export function useTooltip() {
  const bubble = useRef<HTMLDivElement>(null);
  const [tip, setTip] = useState<Tip | null>(null);

  useEffect(() => {
    let timer = 0;
    let current: HTMLElement | null = null;
    const hide = () => {
      window.clearTimeout(timer);
      current = null;
      setTip(null);
    };
    const show = (target: HTMLElement | null) => {
      if (target === current) return;
      hide();
      if (!target) return;
      current = target;
      timer = window.setTimeout(() => {
        if (target.isConnected) setTip({ target, text: target.dataset.tooltip || "" });
      }, DELAY_MS);
    };
    const onOver = (e: PointerEvent) => { if (e.pointerType !== "touch") show(tooltipTarget(e.target)); };
    const onFocus = (e: FocusEvent) => {
      if (e.target instanceof Element && e.target.matches(":focus-visible")) show(tooltipTarget(e.target));
    };
    const onKey = (e: KeyboardEvent) => { if (e.key === "Escape") hide(); };
    const events: [string, EventListener][] = [
      ["pointerover", onOver as EventListener], ["focusin", onFocus as EventListener], ["focusout", hide],
      ["pointerdown", hide], ["keydown", onKey as EventListener], ["scroll", hide], ["dragstart", hide],
    ];
    for (const [name, listener] of events) document.addEventListener(name, listener, true);
    return () => {
      window.clearTimeout(timer);
      for (const [name, listener] of events) document.removeEventListener(name, listener, true);
    };
  }, []);

  useEffect(() => {
    const el = bubble.current;
    if (!el || !tip?.text) return;
    // The popover top layer keeps the bubble above modal <dialog>s.
    el.showPopover();
    place(el, tip.target);
    return () => el.hidePopover();
  }, [tip]);

  return { bubble, text: tip?.text || "" };
}
