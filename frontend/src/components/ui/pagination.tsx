"use client";

import Link from "next/link";
import { ChevronLeft, ChevronRight } from "lucide-react";

type Props = {
  page: number;
  pages: number;
  pending?: boolean;
  href?: string | ((page: number) => string);
  onPageChange?: (page: number) => void;
  replace?: boolean;
  /** Takes over link navigation, so the list can show that it is loading. */
  onNavigate?: (href: string) => void;
};

export function Pagination({ page, pages, pending, href, onPageChange, replace, onNavigate }: Props) {
  const total = Math.max(1, pages);
  function control(next: number, label: string, icon: React.ReactNode) {
    const disabled = !!pending || next < 1 || next > total;
    const url = href && !disabled ? (typeof href === "string" ? `${href}${next}` : href(next)) : "";
    return url ? (
      <Link className="pagination-button" href={url} replace={replace} scroll={false} aria-label={label} onNavigate={onNavigate && ((event) => { event.preventDefault(); onNavigate(url); })}>{icon}</Link>
    ) : (
      <button type="button" className="pagination-button" disabled={disabled} aria-label={label} onClick={() => onPageChange?.(next)}>{icon}</button>
    );
  }
  return <nav className="pagination" aria-label="Phân trang">
    {control(page - 1, "Trang trước", <ChevronLeft size={16} />)}
    <span className="pagination-current" aria-current="page">{page}</span>
    <span className="pagination-total">/ {total}</span>
    {control(page + 1, "Trang sau", <ChevronRight size={16} />)}
  </nav>;
}
