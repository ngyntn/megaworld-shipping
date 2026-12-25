"use client";
import { StaffAvatar } from "@/components/layout/staff-avatar";
import Form from "next/form";
import { Search } from "lucide-react";
export function AdminHeader({
  name,
  query = "",
  keep = {},
  onSearch,
}: {
  name: string;
  query?: string;
  /** Current tab and filters, submitted along with the keyword so searching does not reset them. */
  keep?: Record<string, string | undefined>;
  /** Takes over the navigation, so the page can show that it is searching. */
  onSearch?: (href: string) => void;
}) {
  return (
    <header className="admin-header">
      <Form
        className="header-search"
        action="/admin/rates"
        onSubmit={onSearch && ((event) => {
          event.preventDefault();
          const values = new FormData(event.currentTarget);
          onSearch(`/admin/rates?${new URLSearchParams(values as unknown as Record<string, string>)}`);
        })}
      >
        <Search size={18} />
        {Object.entries(keep).map(([key, value]) => value ? <input key={key} type="hidden" name={key} value={value} /> : null)}
        <input
          name="q"
          type="search"
          aria-label="Tìm kiếm"
          placeholder="Tìm theo POL, POD, hãng tàu…"
          defaultValue={query}
        />
      </Form>
      <div className="staff-profile">
        <StaffAvatar name={name} />
        <span>
          <b>{name}</b>
          <small>Admin</small>
        </span>
      </div>
    </header>
  );
}
