import "server-only";
import { requireSession } from "@/features/auth/services/session";
import { getAllSchedules } from "@/features/schedules/services/all-schedules";
import { matchesScheduleSearch } from "@/features/schedules/utils";
import type { ExportRequest } from "../types";
import { exportRows } from "../selection";

export async function getExportSchedules(request: ExportRequest) {
  const { pb } = await requireSession();
  const { q = "", ...query } = request.filters;
  const rows = (await getAllSchedules(pb, query)).filter(row => matchesScheduleSearch(row, q));
  return exportRows(rows.map(row => [row]), request).flat();
}
