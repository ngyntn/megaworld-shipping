"use client";
import "./tooltip.css";
import { useTooltip } from "./use-tooltip";

/**
 * Shared tooltip. Mounted once in the root layout; give any element `data-tooltip="…"`.
 * Optional: `data-tooltip-side="right"`. Icon-only controls still need their own `aria-label`.
 */
export function TooltipProvider() {
  const { bubble, text } = useTooltip();
  return <div ref={bubble} className="ui-tooltip" role="tooltip" popover="manual">{text}</div>;
}
