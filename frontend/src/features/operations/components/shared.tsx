import { StaffAvatar } from "@/components/layout/staff-avatar";
import { Search } from "lucide-react";
export function ModuleHeader({
  name,
  placeholder,
  onSearch,
  searchOnEnter,
}: {
  name: string;
  placeholder?: string;
  onSearch?: (q: string) => void;
  /** Search only when Enter is pressed (or the box is cleared), for searches that hit the server. */
  searchOnEnter?: boolean;
}) {
  return (
    <header className="admin-header">
      {placeholder ? (
        <label className="header-search">
          <Search size={18} />
          <input
            type="search"
            aria-label="Tìm kiếm"
            placeholder={placeholder}
            onChange={(e) => {
              if (!searchOnEnter || !e.target.value) onSearch?.(e.target.value);
            }}
            onKeyDown={(e) => {
              if (searchOnEnter && e.key === "Enter" && !e.nativeEvent.isComposing) onSearch?.(e.currentTarget.value);
            }}
          />
        </label>
      ) : (
        <div style={{ flex: 1 }} />
      )}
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
export function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="op-field">
      <span>{label}</span>
      {children}
    </label>
  );
}
export function Message({
  error,
  success,
}: {
  error?: string;
  success?: string;
}) {
  return error ? (
    <p role="alert" className="error-message">
      {error}
    </p>
  ) : success ? (
    <p role="status" className="op-success">
      {success}
    </p>
  ) : null;
}
