"use server";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/features/auth/services/session";
import { rateError } from "./services/errors";
import type { ActionResult, ImportPreview, ImportRow } from "./types";

async function preview(
  body: { file_name: string; file_base64: string } | { file_name: string; rows: ImportRow[] },
): Promise<ActionResult<ImportPreview>> {
  const { pb } = await requireSession();
  try {
    const data = await pb.send<ImportPreview>("/api/megaworld/admin/imports/preview", { method: "POST", body });
    // PocketBase does not hot-reload hooks on Windows; an old process answers without `rows`.
    if (!Array.isArray(data.rows)) return { error: "Máy chủ đang chạy phiên bản cũ. Hãy khởi động lại PocketBase rồi thử lại." };
    return { data };
  } catch (e) {
    return rateError(e);
  }
}
export async function previewImport(form: FormData): Promise<ActionResult<ImportPreview>> {
  await requireSession();
  const file = form.get("file");
  if (!(file instanceof File) || !/\.xlsx$/i.test(file.name) || !file.size || file.size > 2 * 1024 * 1024)
    return { error: "Chọn file .xlsx, tối đa 2 MiB và 500 dòng." };
  return preview({ file_name: file.name, file_base64: Buffer.from(await file.arrayBuffer()).toString("base64") });
}
/** Validates rows edited on the review screen; the server creates a fresh import job. */
export async function revalidateImport(fileName: string, rows: ImportRow[]): Promise<ActionResult<ImportPreview>> {
  return preview({ file_name: fileName, rows });
}
export async function commitImport(id: string): Promise<ActionResult<{ imported_rows: number }>> {
  const { pb } = await requireSession();
  if (!/^[a-z0-9]{15}$/.test(id)) return { error: "Mã import không hợp lệ." };
  try {
    const data = await pb.send<{ imported_rows: number }>(`/api/megaworld/admin/imports/${id}/commit`, { method: "POST", body: {} });
    revalidatePath("/admin/rates");
    revalidatePath("/admin/dashboard");
    return { data };
  } catch (e) {
    return rateError(e);
  }
}
