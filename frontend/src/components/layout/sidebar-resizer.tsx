"use client";
import { MAX_WIDTH, MINI_WIDTH, useSidebarWidth } from "./use-sidebar-width";

/** Drag handle on the sidebar's right edge. Double-click restores the default width. */
export function SidebarResizer() {
  const { width, resize, shift, reset } = useSidebarWidth();

  function onPointerDown(event: React.PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.setPointerCapture(event.pointerId);
  }

  function onPointerMove(event: React.PointerEvent<HTMLDivElement>) {
    const handle = event.currentTarget;
    if (!handle.hasPointerCapture(event.pointerId)) return;
    resize(event.clientX - handle.parentElement!.getBoundingClientRect().left);
  }

  function onKeyDown(event: React.KeyboardEvent) {
    if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
    event.preventDefault();
    shift(event.key === "ArrowRight" ? 1 : -1);
  }

  return (
    <div
      className="sidebar-resizer"
      role="separator"
      aria-orientation="vertical"
      aria-label="Kéo để đổi độ rộng menu"
      aria-valuenow={width}
      aria-valuemin={MINI_WIDTH}
      aria-valuemax={MAX_WIDTH}
      tabIndex={0}
      data-tooltip-side="right"
      data-tooltip="Kéo để đổi độ rộng · Nhấp đúp để đặt lại"
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
    />
  );
}
