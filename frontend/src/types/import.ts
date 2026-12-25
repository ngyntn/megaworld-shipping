/** Cell text of one workbook data row, keyed by header; the review table edits these. */
export type ImportRow = { row: number; values: Record<string, string> };
export type ImportItem = { row: number; action: string };
export type ImportCheck<Item extends ImportItem = ImportItem> = {
  id: string;
  total_rows: number;
  valid_rows: number;
  errors: { row: number; message: string }[];
  items: Item[];
  rows: ImportRow[];
};
export type ImportResult<T> =
  | { data: T; error?: never; conflict?: never }
  | { data?: never; error: string; conflict?: boolean };
export type ImportColumn = {
  key: string;
  label: string;
  type?: "date" | "number" | "select";
  width: number;
  options?: [value: string, label: string][];
};
