"use client";
import { createContext, useContext, useEffect } from "react";

/** Starts the animated close of the nearest ModalSurface. */
export const ModalDismissContext = createContext<() => void>(() => {});
export const useModalDismiss = () => useContext(ModalDismissContext);

/** Asked before the modal closes; resolving false keeps it open. */
export type ModalGuard = () => Promise<boolean>;
export const ModalGuardContext = createContext<(guard: ModalGuard | null) => void>(() => {});

/** Guards every way of closing the nearest ModalSurface (close buttons, backdrop, Esc). Pass null to allow. */
export function useModalGuard(guard: ModalGuard | null) {
  const register = useContext(ModalGuardContext);
  useEffect(() => {
    register(guard);
    return () => register(null);
  });
}
