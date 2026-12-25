"use client";
import { useEffect, useLayoutEffect, useRef, useState } from "react";
import { openingCookie } from "../opening-cookie";

const VISIBLE_MS = 900;
const FADE_MS = 300;

export function useOpeningScreen() {
  const [phase, setPhase] = useState<"open" | "leaving" | "done">("open");
  // Kept in a ref so that a re-run of the effects does not read the cleared cookie again.
  const fresh = useRef<boolean | null>(null);

  // The page can come back from the router cache with this screen still in it,
  // so the browser checks the cookie itself, before the first paint.
  useLayoutEffect(() => {
    if (fresh.current === null) {
      fresh.current = document.cookie.split("; ").some((item) => item.startsWith(`${openingCookie}=`));
      document.cookie = `${openingCookie}=; path=/; max-age=0`;
    }
    if (!fresh.current) setPhase("done");
  }, []);

  useEffect(() => {
    const leave = window.setTimeout(() => setPhase((now) => (now === "done" ? now : "leaving")), VISIBLE_MS);
    const done = window.setTimeout(() => setPhase("done"), VISIBLE_MS + FADE_MS);
    return () => {
      window.clearTimeout(leave);
      window.clearTimeout(done);
    };
  }, []);

  return phase;
}
