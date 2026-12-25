"use client";
import { X, Upload, Download, RefreshCw } from "lucide-react";
import { useConfirm } from "@/components/ui/confirm-provider";
import { ModalClose } from "@/components/ui/modal-close";
import { useModalGuard } from "@/components/ui/modal-context";
import { Pagination } from "@/components/ui/pagination";
import { ADMIN_PAGE_SIZE } from "@/lib/pagination";
import { ImportTable, type ImportTableSpec } from "./import-table";
import type { ImportReview } from "./use-import-review";
import type { ImportItem } from "@/types/import";

const STEPS = ["Tải file lên", "Kiểm tra dữ liệu", "Xác nhận nhập"];
type Text = {
  title: string;
  filePrompt: string;
  templateHref: string;
  /** Unit of one valid row, e.g. "dòng" or "chuyến". */
  noun: string;
  changeSummary: string;
  confirmNote: string;
  editNote: string;
};

export function ImportDialogView<Item extends ImportItem>({ state, spec, text }: {
  state: ImportReview<Item>;
  spec: ImportTableSpec<Item>;
  text: Text;
}) {
  const p = state.preview,
    step = !p ? 0 : state.reviewing || state.done != null ? 2 : 1,
    tableRows = !p ? [] : step === 2 ? p.rows.filter((r) => p.items.some((item) => item.row === r.row)) : p.rows,
    newCount = p?.items.filter((item) => item.action === "new").length ?? 0,
    changeCount = (p?.items.length ?? 0) - newCount;
  const ask = useConfirm();
  // Rows that are still waiting to be imported must not be lost by a stray click.
  useModalGuard(p && state.done == null
    ? async () => !!(await ask({
        title: "Xác nhận thoát?",
        description: `${p.rows.length} dòng đang import chưa được nhập, các chỉnh sửa sẽ bị mất.`,
        confirmLabel: "Thoát",
        destructive: true,
      }))
    : null);
  const pickFile = () => {
    if (!state.fileInput.current) return;
    state.fileInput.current.value = "";
    state.fileInput.current.click();
  };
  return (
    <section className="import-dialog" aria-labelledby="import-title">
      <header className="import-header">
        <h1 id="import-title">{text.title}</h1>
        <ModalClose className="editor-close" aria-label="Đóng">
          <X size={20} />
        </ModalClose>
      </header>
      <div className="import-body">
        <ol className="import-steps">
          {STEPS.map((label, i) => (
            <li key={label} className={state.done != null || i < step ? "complete" : i === step ? "active" : ""}
              aria-current={i === step ? "step" : undefined}>
              <span>{state.done != null || i < step ? "✓" : i + 1}</span>
              {label}
            </li>
          ))}
        </ol>
        <input ref={state.fileInput} type="file" accept=".xlsx" aria-label="Chọn file Excel" className="sr-only"
          disabled={state.pending} onChange={(e) => state.upload(e.target.files?.[0])} />
        <div className="import-file">
          <span className="xlsx-icon">XLSX</span>
          <div>
            <strong>{state.fileName || text.filePrompt}</strong>
            <small>{p ? `${p.total_rows} dòng · đã kiểm tra` : "Định dạng .xlsx · tối đa 2 MiB / 500 dòng"}</small>
          </div>
          {state.fileName && (
            <button type="button" className="btn2" disabled={state.pending} onClick={pickFile}>
              <RefreshCw size={16} aria-hidden="true" />
              Đổi file
            </button>
          )}
          <a className="btn2" href={text.templateHref}>
            <Download size={16} aria-hidden="true" />
            Tải file mẫu
          </a>
        </div>
        {!state.fileName && (
          <button type="button" className="import-dropzone" onClick={pickFile} onDragOver={(e) => e.preventDefault()}
            onDrop={(e) => {
              e.preventDefault();
              state.upload(e.dataTransfer.files[0]);
            }}>
            <Upload size={32} />
            <b>Kéo thả file Excel vào đây</b>
            <span>hoặc bấm để chọn file</span>
          </button>
        )}
        {state.pending && (
          <p className="form-hint" role="status">{p ? "Đang xử lý…" : "Đang kiểm tra dữ liệu…"}</p>
        )}
        {p && (
          <>
            <div className="import-summary">
              {newCount > 0 && <span className="valid">{newCount} {text.noun} mới</span>}
              {changeCount > 0 && <span className="neutral">{changeCount} {text.changeSummary}</span>}
              {p.errors.length > 0 && <span className="import-error">{p.errors.length} dòng lỗi</span>}
            </div>
            <ImportTable spec={spec} preview={p}
              rows={tableRows.slice((state.page - 1) * ADMIN_PAGE_SIZE, state.page * ADMIN_PAGE_SIZE)}
              edited={state.edited} disabled={state.pending} readOnly={step === 2}
              onEdit={state.edit} onRemove={state.remove} />
            <Pagination page={state.page} pages={Math.ceil(tableRows.length / ADMIN_PAGE_SIZE)} onPageChange={state.setPage} />
          </>
        )}
      </div>
      <footer className="import-footer">
        <span>
          {state.done != null
            ? `Đã nhập ${state.done} ${text.noun}.`
            : step === 2
              ? `${text.confirmNote}${p?.errors.length ? ` ${p.errors.length} dòng lỗi được bỏ qua.` : ""}`
              : state.dirty
                ? "Dữ liệu đã thay đổi, sẽ được kiểm tra lại trước khi xác nhận."
                : text.editNote}
        </span>
        <div>
          <ModalClose className="btn2">{state.done != null ? "Đóng" : "Hủy"}</ModalClose>
          {state.done == null && (state.dirty || state.conflict) && (
            <button type="button" className="btn2" disabled={state.pending} onClick={() => state.revalidate()}>
              Kiểm tra lại
            </button>
          )}
          {state.done == null && step === 2 && (
            <>
              <button type="button" className="btn2" disabled={state.pending} onClick={() => state.review(false)}>
                Quay lại
              </button>
              <button type="button" className="btn" disabled={state.pending || state.conflict} onClick={state.confirm}>
                Xác nhận nhập
              </button>
            </>
          )}
          {state.done == null && step < 2 && (
            <button type="button" className="btn" disabled={state.pending || (!state.dirty && !p?.valid_rows)}
              onClick={() => state.review(true)}>
              Tiếp tục
            </button>
          )}
        </div>
      </footer>
    </section>
  );
}
