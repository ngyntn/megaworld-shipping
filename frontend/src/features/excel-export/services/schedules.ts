import "server-only";
import { requireSession } from "@/features/auth/services/session";
import { getAllSchedules } from "@/features/schedules/services/all-schedules";
import type { ExportRequest } from "../types";
import { exportRows } from "../selection";

export async function getExportSchedules(request: ExportRequest) {
  const { pb } = await requireSession();
  const rows = await getAllSchedules(pb, request.filters);
  return exportRows(rows.map(row => [row]), request).flat();
}
