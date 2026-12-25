"use client";
import Link from "next/link";
import { StyledSelect } from "@/components/ui/styled-select";
import { Checkbox } from "@/components/ui/checkbox";
import { DatePicker } from "@/components/ui/date-picker";
import { Pagination } from "@/components/ui/pagination";
import { Plus, Upload } from "lucide-react";
import type { Catalog, RateList } from "../types";
import { useRateList } from "../hooks/use-rate-list";
import { useRateNavigation } from "../hooks/use-rate-navigation";
import { RatesTable } from "./rates-table";
import { useRateModals } from "../hooks/use-rate-modals";
import { SelectionBar } from "@/features/bulk-delete/components/selection-bar";
import { useBulkDelete } from "@/features/bulk-delete/hooks/use-bulk-delete";
import { ExportButton } from "@/features/excel-export/components/export-button";
type Props = {
  catalog: Catalog;
  data: RateList;
  params: Record<string, string | undefined>;
};
export function RatesList({ catalog, data, params }: Props) {
  const { pending, target, navigate } = useRateNavigation();
  const filter = (key: string, value: string) => navigate(state.href({ [key]: value, page: "1" }));
  const shown: Props["params"] = target ? Object.fromEntries(new URLSearchParams(target.split("?")[1])) : params;
  const state = useRateList(data.items, params);
  const modals = useRateModals();
  const { showCost, setShowCost, selected, setSelected, href } = state;
  const bulk = useBulkDelete("rates", () => setSelected([]));
  // Rows (groups of container lines) that are selected and still shown on this page.
  const chosen = state.rows.filter((group) => selected.includes(group[0].id));
  const { pageSize } = data;
  const tabs = [
    ["current", "Hiện hành"],
    ["soon", "Sắp hết hạn"],
    ["expired", "Hết hạn"],
    ["history", "Lịch sử"],
    ["all", "Tất cả"],
  ];
  return (
    <main className="rates-content">
      <div className="dashboard-title">
        <div>
          <h1>Quản lý giá cước</h1>
          <p>
            Nhập giá gốc + lợi nhuận → hệ thống tính giá bán. Khách chỉ thấy giá
            bán.
          </p>
        </div>
        <div className="dashboard-actions">
          <ExportButton kind="rates" selectedIds={chosen.flat().map(line => line.id)} selectedCount={chosen.length} filters={params} disabled={pending || bulk.pending} />
          <button type="button" className="btn2" onClick={() => modals.open({ kind: "import" })}>
            <Upload size={16} />
            Import Excel
          </button>
          <button type="button" className="btn" disabled={modals.loading} onClick={() => modals.open({ kind: "editor" })}>
            <Plus size={16} strokeWidth={2.75} />Thêm dòng giá
          </button>
        </div>
      </div>
      <section className="card rates-card" aria-label="Danh sách giá">
        <nav className="rate-tabs" aria-label="Trạng thái giá">
          {tabs.map(([key, label]) => (
            <Link
              key={key}
              className={`rate-tab ${(shown.tab || "current") === key ? "on" : ""}`}
              aria-current={
                (shown.tab || "current") === key ? "page" : undefined
              }
              href={href({ tab: key, page: "1" })}
              onNavigate={(event) => {
                event.preventDefault();
                navigate(href({ tab: key, page: "1" }));
              }}
            >
              {label}
              {key !== "all" &&
                ` · ${data.counts[key].toLocaleString("vi-VN")}`}
            </Link>
          ))}
          <Checkbox labelClassName="cost-toggle" checked={showCost} onChange={e => setShowCost(e.target.checked)} label={<>Hiện giá gốc &amp; lợi nhuận</>} />
        </nav>
        <form className="rate-filters" action="/admin/rates">
          <input type="hidden" name="tab" value={params.tab || "current"} />
          {params.q && <input type="hidden" name="q" value={params.q} />}
          {[
            ["pol", "POL"],
            ["pod", "POD"],
            ["carrier", "Hãng tàu"],
          ].map(([key, label]) => (
            <StyledSelect key={key} label={label} value={shown[key] || ""} onValueChange={value => filter(key, value)} options={[{ value: "", label: `Tất cả ${label}` }, ...(key === "carrier" ? catalog.carriers.map(c => ({ value: c.id, label: c.code })) : catalog.ports.filter(p => key === "pol" ? p.can_be_pol : p.can_be_pod).map(p => ({ value: p.id, label: p.name })))]} />
          ))}
          <DatePicker label="Validity" mode="month" name="month" value={shown.month || ""} onValueChange={value => filter("month", value)} />
        </form>
        <SelectionBar
          count={chosen.length}
          scope="trên trang này"
          pending={bulk.pending}
          onDelete={() =>
            bulk.remove({
              ids: chosen.flat().map((line) => line.id),
              count: chosen.length,
              all: chosen.length === state.rows.length,
            })
          }
        />
        <RatesTable data={data} state={state} loading={pending} />
        <footer className="rates-pagination">
          <span>
            Hiển thị {Math.max(0, Math.min(pageSize, data.total - (data.page - 1) * pageSize))} / {data.total} dòng giá
            · giá hết hạn tự đổi trạng thái theo ngày
          </span>
          <Pagination page={data.page} pages={data.pages} pending={pending} href={page => href({ page: String(page) })} onNavigate={navigate} />
        </footer>
      </section>
    </main>
  );
}
