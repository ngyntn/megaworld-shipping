"use client";
import { CarrierBadge } from "./carrier-badge";
import { usePlaceholderLogo } from "./use-placeholder-logo";

type Props = {
  code: string;
  name?: string;
  /** Logo uploaded on the "Hãng tàu & cảng" page — the single source of truth. */
  logoUrl?: string;
  /** sm 48×28 (tables) · md 52×30 (panels, default) · lg 64×32 (catalog list). Styles live in admin.css (global). */
  size?: "sm" | "md" | "lg";
};

/** Carrier logo used everywhere; draws a text badge when there is no real logo. */
export function CarrierLogo({ code, name, logoUrl, size = "md" }: Props) {
  const { image, check, isPlaceholder } = usePlaceholderLogo(logoUrl);
  if (!logoUrl || isPlaceholder) return <CarrierBadge code={code} size={size} />;
  // eslint-disable-next-line @next/next/no-img-element -- PocketBase file URL, sized by CSS
  return <img ref={image} onLoad={check} className={`carrier-logo carrier-logo-${size}`} src={logoUrl} style={{ backgroundImage: `url("${logoUrl}")` }} alt={name || code} decoding="async" />;
}
