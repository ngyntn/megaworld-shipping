"use client";
import { useRef, useState, useTransition } from "react";
import { useToast } from "@/components/feedback/toast-provider";
import { ADMIN_PAGE_SIZE } from "@/lib/pagination";
import type { ImportCheck, ImportItem, ImportResult, ImportRow } from "@/types/import";

export type ImportActions<Item extends ImportItem> = {
  preview: (form: FormData) => Promise<ImportResult<ImportCheck<Item>>>;
  revalidate: (fileName: string, rows: ImportRow[]) => Promise<ImportResult<ImportCheck<Item>>>;
  commit: (id: string) => Promise<ImportResult<{ imported_rows: number }>>;
  /** Cell values after an edit; lets a feature clear cells that no longer apply. */
  applyEdit?: (values: Record<string, string>, key: string) => Record<string, string>;
  successMessage: (count: number) => string;
  onImported?: () => void;
};

/** State of the three import steps: upload, editable check, read-only confirmation. */
export function useImportReview<Item extends ImportItem>(actions: ImportActions<Item>) {
  const [preview, setPreview] = useState<ImportCheck<Item> | null>(null),
    [fileName, setFileName] = useState(""),
    [page, setPage] = useState(1),
    [done, setDone] = useState<number | null>(null),
    [conflict, setConflict] = useState(false),
    [reviewing, setReviewing] = useState(false),
    [removed, setRemoved] = useState(false),
    [edited, setEdited] = useState<ReadonlySet<number>>(new Set());
  const toast = useToast();
  const [pending, startTransition] = useTransition(),
    fileInput = useRef<HTMLInputElement>(null);
  const dirty = edited.size > 0 || removed;
  function reset() {
    setDone(null);
    setConflict(false);
    setReviewing(false);
    setRemoved(false);
    setPage(1);
    setEdited(new Set());
  }
  function upload(file?: File) {
    if (!file || pending) return;
    setPreview(null);
    reset();
    setFileName(file.name);
    const form = new FormData();
    form.set("file", file);
    startTransition(async () => {
      const result = await actions.preview(form);
      if (result.data) setPreview(result.data);
      else toast(result.error, "error");
    });
  }
  function edit(row: number, key: string, value: string) {
    setPreview((current) => current && {
      ...current,
      rows: current.rows.map((item) => {
        if (item.row !== row) return item;
        const values = { ...item.values, [key]: value };
        return { ...item, values: actions.applyEdit?.(values, key) ?? values };
      }),
    });
    setEdited((current) => new Set(current).add(row));
  }
  /** Drops a row from this import only; the next check sends the remaining rows. */
  function remove(row: number) {
    if (!preview || pending || preview.rows.length < 2) return;
    const items = preview.items.filter((item) => item.row !== row);
    setPreview({
      ...preview,
      rows: preview.rows.filter((item) => item.row !== row),
      items,
      errors: preview.errors.filter((item) => item.row !== row),
      total_rows: preview.rows.length - 1,
      valid_rows: items.length,
    });
    setEdited((current) => new Set([...current].filter((item) => item !== row)));
    setRemoved(true);
    setPage((current) => Math.min(current, Math.ceil((preview.rows.length - 1) / ADMIN_PAGE_SIZE)));
  }
  /** With `proceed`, a clean result goes straight on to the confirmation step. */
  function revalidate(proceed = false) {
    if (!preview || pending) return;
    startTransition(async () => {
      const result = await actions.revalidate(fileName, preview.rows);
      if (result.data) {
        setPreview(result.data);
        reset();
        if (proceed && result.data.valid_rows && !result.data.errors.length) setReviewing(true);
      } else toast(result.error, "error");
    });
  }
  function review(next: boolean) {
    // Changed rows must be checked by the server before they can be confirmed.
    if (next && dirty) return revalidate(true);
    if (next && !preview?.valid_rows) return;
    setReviewing(next);
    setPage(1);
  }
  function confirm() {
    if (!preview || pending || conflict || dirty || done != null) return;
    startTransition(async () => {
      const result = await actions.commit(preview.id);
      if (result.data) {
        setDone(result.data.imported_rows);
        toast(actions.successMessage(result.data.imported_rows));
        actions.onImported?.();
      } else {
        toast(result.error, "error");
        setConflict(!!result.conflict);
      }
    });
  }
  return { preview, fileName, done, conflict, reviewing, pending, dirty, edited, page, fileInput, setPage, upload, edit, remove, revalidate, review, confirm };
}
export type ImportReview<Item extends ImportItem> = ReturnType<typeof useImportReview<Item>>;
