import "server-only";
import type PocketBase from "pocketbase";
import type { Schedule, SchedulePage } from "@/features/operations/types";

/** Every schedule matching the backend filters, whatever page the caller is on. */
export async function getAllSchedules(pb: PocketBase, filters: Record<string, string>) {
  const rows: Schedule[] = [];
  for (let page = 1; ; page++) {
    const result = await pb.send<SchedulePage>("/api/megaworld/admin/schedules", { query: { ...filters, page, per_page: 100 }, requestKey: null });
    rows.push(...result.items);
    if (!result.has_more) return rows;
  }
}
