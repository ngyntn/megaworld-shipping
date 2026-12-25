"use server";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/features/auth/services/session";
import { operationError } from "@/features/operations/services/errors";
import { AVATAR_MAX_BYTES, AVATAR_TYPES } from "./avatar-rules";

/** Saves the chosen picture; a form without a file removes the current one. */
export async function updateAvatar(form: FormData) {
  const { pb, staff } = await requireSession();
  try {
    const file = form.get("avatar");
    const data = new FormData();
    if (file instanceof File && file.size) {
      if (file.size > AVATAR_MAX_BYTES || !AVATAR_TYPES.includes(file.type))
        throw Error("Ảnh đại diện phải là PNG, JPEG hoặc WebP, tối đa 2 MB.");
      data.set("avatar", file);
    } else data.set("avatar", "");
    const saved = await pb.collection("staff").update(staff.id, data);
    // PocketBase ignores unknown fields, so an outdated database would otherwise look like success.
    if (saved.avatar === undefined) throw Error("Backend chưa cập nhật database. Hãy khởi động lại backend rồi thử lại.");
    revalidatePath("/admin", "layout");
    return { success: data.get("avatar") ? "Đã cập nhật ảnh đại diện." : "Đã bỏ ảnh đại diện." };
  } catch (e) {
    return operationError(e);
  }
}
