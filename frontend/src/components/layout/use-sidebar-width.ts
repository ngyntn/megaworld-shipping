"use client";
import { useEffect, useState } from "react";

const DEFAULT_WIDTH = 264;
export const MINI_WIDTH = 72;
export const MAX_WIDTH = 400;
/** The only widths the sidebar can have: icons only, default, wide. */
const LEVELS = [MINI_WIDTH, DEFAULT_WIDTH, MAX_WIDTH];
const KEY = "megaworld.sidebar.width";

/** Below 70% of the default it collapses; past halfway to the maximum it goes wide. */
function snap(width: number) {
  if (width < DEFAULT_WIDTH * 0.7) return MINI_WIDTH;
  return width < (DEFAULT_WIDTH + MAX_WIDTH) / 2 ? DEFAULT_WIDTH : MAX_WIDTH;
}

/**
 * Written on <html> rather than on the sidebar: each admin page renders its own sidebar,
 * and the root element keeps the width across client navigations without a jump.
 */
function apply(width: number) {
  const root = document.documentElement;
  // The default level leaves the variable unset, so the per-breakpoint widths in admin.css apply.
  if (width === DEFAULT_WIDTH) root.style.removeProperty("--sidebar-w");
  else root.style.setProperty("--sidebar-w", `${width}px`);
  root.toggleAttribute("data-sidebar-mini", width === MINI_WIDTH);
}

export function useSidebarWidth() {
  const [width, setWidth] = useState(DEFAULT_WIDTH);

  useEffect(() => {
    const saved = Number(localStorage.getItem(KEY));
    if (!saved) return;
    setWidth(snap(saved));
    apply(snap(saved));
  }, []);

  function set(value: number) {
    setWidth(value);
    apply(value);
    localStorage.setItem(KEY, String(value));
  }

  const resize = (pointerWidth: number) => set(snap(pointerWidth));
  /** One level narrower (-1) or wider (1), for the keyboard. */
  const shift = (direction: -1 | 1) => set(LEVELS[Math.min(Math.max(LEVELS.indexOf(width) + direction, 0), LEVELS.length - 1)]);

  function reset() {
    setWidth(DEFAULT_WIDTH);
    localStorage.removeItem(KEY);
    document.documentElement.style.removeProperty("--sidebar-w");
    document.documentElement.removeAttribute("data-sidebar-mini");
  }

  return { width, resize, shift, reset };
}
