"use client";
import { useCallback, useEffect, useLayoutEffect, useRef } from "react";
import { ModalDismissContext, ModalGuardContext, type ModalGuard } from "./modal-context";

const CLOSE_MS = 220;

type Props = {
  children: React.ReactNode;
  className: string;
  label: string;
  initialFocus?: string;
  /** Called once the exit animation has finished; the owner unmounts the modal here. */
  onClosed: () => void;
};

export function ModalSurface({ children, className, label, onClosed, initialFocus }: Props) {
  const ref = useRef<HTMLDialogElement>(null);
  const closing = useRef(false);
  const pressedBackdrop = useRef(false);
  const guard = useRef<ModalGuard | null>(null);
  const asking = useRef(false);
  const register = useCallback((next: ModalGuard | null) => {
    guard.current = next;
  }, []);
  const onClosedRef = useRef(onClosed);
  useEffect(() => {
    onClosedRef.current = onClosed;
  }, [onClosed]);

  const close = useCallback(() => {
    const dialog = ref.current;
    if (!dialog || closing.current) return;
    closing.current = true;
    dialog.classList.add("is-closing");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.setTimeout(() => onClosedRef.current(), reduced ? 0 : CLOSE_MS);
  }, []);

  const dismiss = useCallback(async () => {
    if (asking.current) return;
    if (guard.current) {
      asking.current = true;
      const allowed = await guard.current();
      asking.current = false;
      if (!allowed) return;
    }
    close();
  }, [close]);

  useLayoutEffect(() => {
    const dialog = ref.current!;
    const previous = document.activeElement as HTMLElement | null;
    dialog.showModal();
    if (initialFocus) dialog.querySelector<HTMLElement>(initialFocus)?.focus({ preventScroll: true });
    // showModal() focuses the first control; the browser may scroll the dialog to reveal it
    // while the panel is still off-screen. Reset that so the slide starts from the edge.
    dialog.scrollTo(0, 0);
    // Paint the off-screen state first, then flip to open so the transition runs from the edge.
    let frame = requestAnimationFrame(() => {
      frame = requestAnimationFrame(() => dialog.classList.add("is-open"));
    });
    return () => {
      cancelAnimationFrame(frame);
      dialog.close();
      previous?.focus({ preventScroll: true });
    };
  }, [initialFocus]);

  return (
    <ModalDismissContext value={dismiss}>
      <ModalGuardContext value={register}>
        <dialog
          ref={ref}
          className={className}
          aria-label={label}
          onCancel={(e) => {
            // A file picker closed with "Cancel" fires a bubbling `cancel` event from its <input>;
            // only Esc on the dialog itself should close the modal.
            if (e.target !== e.currentTarget) return;
            e.preventDefault();
            dismiss();
          }}
          onKeyDown={(e) => {
            // Handle Esc here for guarded modals: browsers may force a second `cancel` through.
            if (e.key !== "Escape" || e.defaultPrevented || !guard.current) return;
            e.preventDefault();
            dismiss();
          }}
          onMouseDown={(e) => {
            pressedBackdrop.current = e.target === e.currentTarget;
          }}
          onClick={(e) => {
            // Dragging a text selection out of the panel and releasing on the backdrop must not close it.
            if (e.target === e.currentTarget && pressedBackdrop.current) dismiss();
          }}
        >
          {children}
        </dialog>
      </ModalGuardContext>
    </ModalDismissContext>
  );
}
