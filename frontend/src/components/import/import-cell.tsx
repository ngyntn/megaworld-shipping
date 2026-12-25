import { DatePicker } from "@/components/ui/date-picker";
import { StyledSelect } from "@/components/ui/styled-select";
import type { ImportColumn } from "@/types/import";

export function ImportCell({ column, value, label, disabled, onChange }: {
  column: ImportColumn; value: string; label: string; disabled: boolean; onChange: (value: string) => void;
}) {
  if (column.type === "select") {
    const known = column.options!.some(([v]) => v === value);
    const options = [...(known ? [] : [[value, value || "—"]]), ...column.options!].map(([v, text]) => ({ value: v, label: text }));
    return <StyledSelect floating aria-label={label} disabled={disabled} value={value} options={options} onValueChange={onChange} />;
  }
  if (column.type === "date")
    return <DatePicker compact name={label} label={label} disabled={disabled} value={value} onValueChange={onChange} />;
  // Number inputs blank out values such as "1,900"; show those as text so they can be fixed.
  const type = column.type === "number" && value && !/^\d+(\.\d+)?$/.test(value) ? "text" : column.type;
  return (
    <input className="import-input" aria-label={label} disabled={disabled} value={value} type={type || "text"}
      min={type === "number" ? 0 : undefined} step="any" onChange={(e) => onChange(e.target.value)} />
  );
}

/** Read-only text of a cell. */
export function cellText(column: ImportColumn, value: string) {
  if (column.type === "date") return value.split("-").reverse().join("/") || "—";
  return column.options?.find(([v]) => v === value)?.[1] ?? (value || "—");
}
