import { cellText } from "@/components/import/import-cell";
import type { ImportTableSpec } from "@/components/import/import-table";
import type { ImportColumn } from "@/types/import";
import { money } from "@/lib/format";
import { containers, type Catalog, type ImportPreview } from "./types";
import { importMessage } from "./import-messages";

export type RateImportItem = ImportPreview["items"][number];

const columns = (catalog: Catalog): ImportColumn[] => {
  const ports = (allowed: "can_be_pol" | "can_be_pod") =>
    catalog.ports.filter((p) => p[allowed]).map((p): [string, string] => [p.code, `${p.name} (${p.code})`]);
  return [
    { key: "carrier_code", label: "Hãng", type: "select", width: 100, options: catalog.carriers.map((c) => [c.code, c.code]) },
    { key: "pol_code", label: "POL", type: "select", width: 180, options: ports("can_be_pol") },
    { key: "pod_code", label: "POD", type: "select", width: 180, options: ports("can_be_pod") },
    { key: "container_type", label: "Cont", type: "select", width: 86, options: containers.map((c) => [c, c]) },
    { key: "cost_price_usd", label: "Giá gốc", type: "number", width: 100 },
    { key: "margin_usd", label: "Lãi", type: "number", width: 90 },
    { key: "valid_from", label: "Hiệu lực từ", type: "date", width: 140 },
    { key: "valid_to", label: "Hiệu lực đến", type: "date", width: 140 },
    { key: "service_type", label: "Dịch vụ", type: "select", width: 100, options: [["direct", "Direct"], ["transit", "Transit"]] },
    { key: "transit_days", label: "Transit (ngày)", type: "number", width: 100 },
    { key: "trade_term", label: "Điều kiện", width: 90 },
    { key: "cargo_type", label: "Loại hàng", width: 90 },
    { key: "surcharges", label: "Phụ phí", width: 160 },
    { key: "local_charges", label: "Phí local", width: 160 },
    { key: "public_note", label: "Ghi chú cho khách", width: 200 },
    { key: "internal_note", label: "Ghi chú nội bộ", width: 200 },
  ];
};

/** Text of a cell as the import will store it, including server-computed money and defaults. */
function display(column: ImportColumn, value: string, item?: RateImportItem) {
  if (column.key === "cost_price_usd" && item) return money(item.cost_price_cents);
  if (column.key === "margin_usd" && item) return money(item.margin_cents);
  if (column.key === "trade_term") return value || "FOB";
  if (column.key === "cargo_type") return value || "GC";
  return cellText(column, value);
}

export const rateImportSpec = (catalog: Catalog): Omit<ImportTableSpec<RateImportItem>, "hint"> => ({
  columns: columns(catalog),
  computed: { label: "Giá bán", render: (item) => money(item.sell_price_cents) },
  changeLabel: "Thay giá",
  message: importMessage,
  display,
});
