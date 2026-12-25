"use client";
import { useTransition } from "react";
import { useRouter } from "next/navigation";
import { useToast } from "@/components/feedback/toast-provider";
import { updateAvatar } from "../avatar-actions";
import { AVATAR_MAX_BYTES, AVATAR_TYPES } from "../avatar-rules";

/** Uploads as soon as a picture is chosen; call with no file to remove the current one. */
export function useAvatarUpload() {
  const [pending, start] = useTransition();
  const router = useRouter();
  const toast = useToast();

  function upload(file?: File) {
    if (file && (file.size > AVATAR_MAX_BYTES || !AVATAR_TYPES.includes(file.type))) {
      toast("Ảnh đại diện phải là PNG, JPEG hoặc WebP, tối đa 2 MB.", "error");
      return;
    }
    const data = new FormData();
    if (file) data.set("avatar", file);
    start(async () => {
      const result = await updateAvatar(data);
      if ("error" in result && result.error) toast(result.error, "error");
      else if ("success" in result && result.success) toast(result.success);
      router.refresh();
    });
  }

  return { pending, upload };
}
