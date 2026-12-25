"use client";
import "./avatar-picker.css";
import { Camera, X } from "lucide-react";
import { StaffAvatar, useStaffAvatarUrl } from "@/components/layout/staff-avatar";
import { AVATAR_TYPES } from "../avatar-rules";
import { useAvatarUpload } from "../hooks/use-avatar-upload";

export function AvatarPicker({ name }: { name: string }) {
  const url = useStaffAvatarUrl();
  const { pending, upload } = useAvatarUpload();
  return (
    <div className="avatar-picker" aria-busy={pending}>
      <label data-tooltip="Đổi ảnh đại diện · PNG, JPEG, WebP tối đa 2 MB">
        <StaffAvatar name={name} />
        <span className="avatar-picker-badge"><Camera size={13} aria-hidden="true" /></span>
        <input
          type="file"
          accept={AVATAR_TYPES.join(",")}
          aria-label="Đổi ảnh đại diện"
          disabled={pending}
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) upload(file);
          }}
        />
      </label>
      {url && (
        <button type="button" className="avatar-picker-remove" aria-label="Bỏ ảnh đại diện" data-tooltip="Bỏ ảnh đại diện" disabled={pending} onClick={() => upload()}>
          <X size={13} strokeWidth={2.6} aria-hidden="true" />
        </button>
      )}
    </div>
  );
}
