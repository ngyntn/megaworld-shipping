"use client";
import { useEffect, useRef, useState } from "react";

/**
 * The seeded mock logos are 160×48 bitmaps of the carrier code, which turn blurry at table size.
 * Spot them by those dimensions so the caller can draw the code as real text instead.
 */
export function usePlaceholderLogo(url?: string) {
  const image = useRef<HTMLImageElement>(null);
  const [placeholderUrl, setPlaceholderUrl] = useState("");

  const check = () => {
    const el = image.current;
    if (url && el?.naturalWidth === 160 && el.naturalHeight === 48) setPlaceholderUrl(url);
  };
  // The image may have loaded before hydration, in which case onLoad never fires.
  useEffect(check, [url]);

  return { image, check, isPlaceholder: !!url && placeholderUrl === url };
}
