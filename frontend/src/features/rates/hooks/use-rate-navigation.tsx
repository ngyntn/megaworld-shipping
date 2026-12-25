"use client";
import { useRouter } from "next/navigation";
import { createContext, useContext, useOptimistic, useTransition } from "react";

type Navigation = {
  pending: boolean;
  /** URL being loaded, so tabs and filters can show the new choice right away. */
  target: string | null;
  navigate: (href: string) => void;
};

const Context = createContext<Navigation | null>(null);

export function RateNavigationProvider({ children }: { children: React.ReactNode }) {
  const router = useRouter();
  const [pending, start] = useTransition();
  const [target, setTarget] = useOptimistic<string | null>(null);
  const navigate = (href: string) =>
    start(() => {
      setTarget(href);
      router.push(href, { scroll: false });
    });
  return <Context value={{ pending, target, navigate }}>{children}</Context>;
}

export function useRateNavigation() {
  const value = useContext(Context);
  if (!value) throw new Error("RateNavigationProvider is missing.");
  return value;
}
