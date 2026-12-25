"use client";
import { ImportDialogView } from "@/components/import/import-dialog-view";
import { useImportReview } from "@/components/import/use-import-review";
import { money } from "@/lib/format";
import { commitImport, previewImport, revalidateImport } from "../import-actions";
import { rateImportSpec, type RateImportItem } from "../import-spec";
import type { Catalog } from "../types";

export function ImportDialog({ catalog }: { catalog: Catalog }) {
  const state = useImportReview<RateImportItem>({
    preview: previewImport,
    revalidate: revalidateImport,
    commit: commitImport,
    successMessage: (count) => `Đã nhập thành công ${count} dòng giá.`,
    applyEdit: (values, key) => {
      // A typed margin replaces the margin mode carried by old workbooks.
      if (key === "margin_usd") delete values.margin_mode;
      return values;
    },
  });
  return (
    <ImportDialogView
      state={state}
      spec={{
        ...rateImportSpec(catalog),
        hint: (item, values) => !values.margin_usd && <small>Lãi theo cấu hình: {money(item.margin_cents)}</small>,
      }}
      text={{
        title: "Import giá cước từ Excel",
        filePrompt: "Chọn bảng giá cần nhập",
        templateHref: "/admin/rates/import/template",
        noun: "dòng",
        changeSummary: "dòng thay giá",
        confirmNote: "Kiểm tra lần cuối rồi bấm xác nhận. Giá bị thay sẽ được lưu vào lịch sử.",
        editNote: "Dòng lỗi sẽ được bỏ qua. Bạn có thể sửa trực tiếp trên bảng.",
      }}
    />
  );
}
