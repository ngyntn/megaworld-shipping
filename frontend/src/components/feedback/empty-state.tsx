import type { LucideIcon } from "lucide-react";
import "./empty-state.css";

/** Centred "nothing to show" message with an icon. It takes the free height of a flex column parent. */
export function EmptyState({ icon: Icon, message }: { icon: LucideIcon; message: string }) {
  return (
    <div className="ui-empty" role="status">
      <span><Icon size={26} strokeWidth={1.7} aria-hidden="true" /></span>
      <p>{message}</p>
    </div>
  );
}
