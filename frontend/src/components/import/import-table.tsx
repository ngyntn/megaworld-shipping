import { Trash2 } from "lucide-react";
import { ImportCell, cellText } from "./import-cell";
import type { ImportCheck, ImportColumn, ImportItem, ImportRow } from "@/types/import";

/** What differs between the import kinds on the review table. */
export type ImportTableSpec<Item extends ImportItem> = {
  columns: ImportColumn[];
  /** Server-computed column shown before the check result. */
  computed: { label: string; render: (item: Item) => React.ReactNode };
  /** Badge text of a valid row that changes existing data. */
  changeLabel: string;
  message: (error: string) => string;
  display?: (column: ImportColumn, value: string, item?: Item) => string;
  hint?: (item: Item, values: Record<string, string>) => React.ReactNode;
};

export function ImportTable<Item extends ImportItem>({ spec, preview, rows, edited, disabled, readOnly, onEdit, onRemove }: {
  spec: ImportTableSpec<Item>;
  preview: ImportCheck<Item>;
  rows: ImportRow[];
  edited: ReadonlySet<number>;
  disabled: boolean;
  /** Plain text instead of controls, for the confirmation step. */
  readOnly?: boolean;
  onEdit: (row: number, key: string, value: string) => void;
  onRemove: (row: number) => void;
}) {
  const display = spec.display ?? cellText;
  return (
    <div className="import-table-scroll">
      <table className="import-table">
        <thead>
          <tr>
            <th>Dòng Excel</th>
            {spec.columns.map((c) => <th key={c.key} style={{ minWidth: c.width }}>{c.label}</th>)}
            <th>{spec.computed.label}</th>
            <th className="import-status">Kết quả kiểm tra</th>
          </tr>
        </thead>
        <tbody>
          {rows.map(({ row, values }) => {
            const item = preview.items.find((r) => r.row === row);
            const error = preview.errors.find((e) => e.row === row);
            const changed = edited.has(row);
            const tone = changed ? "pending" : error ? "import-error" : item?.action === "new" ? "valid" : "neutral";
            return (
              <tr key={row} className={error && !changed ? "import-invalid" : ""}>
                <td>#{row}</td>
                {spec.columns.map((c) => (
                  <td key={c.key}>
                    {readOnly
                      ? display(c, values[c.key] || "", item)
                      : <ImportCell column={c} value={values[c.key] || ""} label={`${c.label} dòng ${row}`} disabled={disabled} onChange={(v) => onEdit(row, c.key, v)} />}
                  </td>
                ))}
                <td><b>{item && !changed ? spec.computed.render(item) : "—"}</b></td>
                <td className="import-status">
                  <div className="import-status-line">
                    <span className={`import-result ${tone}`}>
                      {changed ? "Chờ kiểm tra" : error ? spec.message(error.message) : item?.action === "new" ? "Mới" : spec.changeLabel}
                    </span>
                    {!readOnly && (
                      <button type="button" className="import-remove" aria-label={`Bỏ dòng ${row}`} title="Bỏ dòng này"
                        disabled={disabled || preview.rows.length < 2} onClick={() => onRemove(row)}>
                        <Trash2 size={15} aria-hidden="true" />
                      </button>
                    )}
                  </div>
                  {!readOnly && !changed && item && spec.hint?.(item, values)}
                </td>
              </tr>
            );
          })}
        </tbody>
      </table>
    </div>
  );
}
