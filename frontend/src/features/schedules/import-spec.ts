import type { ImportTableSpec } from "@/components/import/import-table";
import type { ImportColumn } from "@/types/import";
import type { OperationsCatalog } from "@/features/operations/types";
import type { ScheduleImportPreview } from "./types";
import { scheduleImportMessage } from "./import-messages";

export type ScheduleImportItem = ScheduleImportPreview["items"][number];

const columns = (catalog: OperationsCatalog): ImportColumn[] => {
  const ports = (allowed: (p: OperationsCatalog["ports"][number]) => boolean) =>
    catalog.ports.filter((p) => p.active && allowed(p)).map((p): [string, string] => [p.code, `${p.name} (${p.code})`]);
  return [
    { key: "carrier_code", label: "Hãng", type: "select", width: 100, options: catalog.carriers.filter((c) => c.active).map((c) => [c.code, c.code]) },
    { key: "pol_code", label: "POL", type: "select", width: 180, options: ports((p) => p.can_be_pol && p.country_code === "VN") },
    { key: "pod_code", label: "POD", type: "select", width: 180, options: ports((p) => p.can_be_pod) },
    { key: "vessel_name", label: "Tên tàu", width: 160 },
    { key: "voyage", label: "Chuyến", width: 100 },
    { key: "etd", label: "ETD", type: "date", width: 140 },
    { key: "eta", label: "ETA", type: "date", width: 140 },
    { key: "service_type", label: "Dịch vụ", type: "select", width: 100, options: [["direct", "Direct"], ["transit", "Transit"]] },
    { key: "transshipment_port", label: "Cảng chuyển tải", width: 160 },
    { key: "public_note", label: "Ghi chú cho khách", width: 200 },
  ];
};

export const scheduleImportSpec = (catalog: OperationsCatalog): ImportTableSpec<ScheduleImportItem> => ({
  columns: columns(catalog),
  computed: { label: "Transit (ngày)", render: (item) => item.transit_days },
  changeLabel: "Cập nhật",
  message: scheduleImportMessage,
});
