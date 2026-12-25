"use client";
import { createContext, useContext } from "react";

/** Filled by app/admin/layout.tsx so that no page header has to pass the picture down. */
const AvatarUrl = createContext("");

export function StaffAvatarProvider({ url, children }: { url: string; children: React.ReactNode }) {
  return <AvatarUrl value={url}>{children}</AvatarUrl>;
}

export const useStaffAvatarUrl = () => useContext(AvatarUrl);

/** The signed-in staff member's picture, or their initials when there is none. */
export function StaffAvatar({ name }: { name: string }) {
  const url = useStaffAvatarUrl();
  return (
    <span className="avatar">
      {url ? (
        // eslint-disable-next-line @next/next/no-img-element -- PocketBase thumbnail URL
        <img src={url} alt="" />
      ) : (
        name.split(/\s+/).filter(Boolean).slice(-2).map((part) => part[0]).join("").toUpperCase()
      )}
    </span>
  );
}
