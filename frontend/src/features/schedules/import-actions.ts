"use server";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/features/auth/services/session";
import { rateError } from "@/features/rates/services/errors";
import type { ImportRow } from "@/types/import";
import type { ScheduleImportPreview, ScheduleImportResult } from "./types";

const MAX_BYTES = 2 * 1024 * 1024;

async function preview(
  body: { file_name: string; file_base64: string } | { file_name: string; rows: ImportRow[] },
): Promise<ScheduleImportResult<ScheduleImportPreview>> {
  const { pb } = await requireSession();
  try {
    const data = await pb.send<ScheduleImportPreview>("/api/megaworld/admin/schedule-imports/preview", { method: "POST", body });
    // PocketBase does not hot-reload hooks on Windows; an old process answers without `rows`.
    if (!Array.isArray(data.rows)) return { error: "Máy chủ đang chạy phiên bản cũ. Hãy khởi động lại PocketBase rồi thử lại." };
    return { data };
  } catch (e) {
    return rateError(e);
  }
}
export async function previewScheduleImport(form: FormData): Promise<ScheduleImportResult<ScheduleImportPreview>> {
  await requireSession();
  const file = form.get("file");
  if (!(file instanceof File) || !/\.xlsx$/i.test(file.name) || !file.size || file.size > MAX_BYTES)
    return { error: "Chọn file .xlsx, tối đa 2 MiB và 500 dòng." };
  return preview({ file_name: file.name, file_base64: Buffer.from(await file.arrayBuffer()).toString("base64") });
}
/** Validates rows edited on the review screen; the server creates a fresh import job. */
export async function revalidateScheduleImport(fileName: string, rows: ImportRow[]): Promise<ScheduleImportResult<ScheduleImportPreview>> {
  return preview({ file_name: fileName, rows });
}
export async function commitScheduleImport(id: string): Promise<ScheduleImportResult<{ imported_rows: number }>> {
  const { pb } = await requireSession();
  if (!/^[a-z0-9]{15}$/.test(id)) return { error: "Mã import không hợp lệ." };
  try {
    const data = await pb.send<{ imported_rows: number }>(`/api/megaworld/admin/schedule-imports/${id}/commit`, { method: "POST", body: {} });
    revalidatePath("/admin/schedules");
    revalidatePath("/admin/dashboard");
    return { data };
  } catch (e) {
    return rateError(e);
  }
}
