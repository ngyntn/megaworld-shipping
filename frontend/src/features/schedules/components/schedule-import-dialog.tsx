"use client";
import { ImportDialogView } from "@/components/import/import-dialog-view";
import { useImportReview } from "@/components/import/use-import-review";
import type { OperationsCatalog } from "@/features/operations/types";
import { commitScheduleImport, previewScheduleImport, revalidateScheduleImport } from "../import-actions";
import { scheduleImportSpec, type ScheduleImportItem } from "../import-spec";

export function ScheduleImportDialog({ catalog, onImported }: { catalog: OperationsCatalog; onImported: () => void }) {
  const state = useImportReview<ScheduleImportItem>({
    preview: previewScheduleImport,
    revalidate: revalidateScheduleImport,
    commit: commitScheduleImport,
    onImported,
    successMessage: (count) => `Đã nhập thành công ${count} chuyến tàu.`,
    applyEdit: (values, key) => {
      // A direct service has no transshipment port.
      if (key === "service_type" && values.service_type === "direct") values.transshipment_port = "";
      return values;
    },
  });
  return (
    <ImportDialogView
      state={state}
      spec={scheduleImportSpec(catalog)}
      text={{
        title: "Import lịch tàu từ Excel",
        filePrompt: "Chọn lịch tàu cần nhập",
        templateHref: "/admin/schedules/import/template",
        noun: "chuyến",
        changeSummary: "chuyến cập nhật",
        confirmNote: "Kiểm tra lần cuối rồi bấm xác nhận. Chuyến đã có sẽ được cập nhật, tuyến chưa có sẽ được tạo tự động.",
        editNote: "Dòng lỗi sẽ được bỏ qua. Bạn có thể sửa trực tiếp trên bảng.",
      }}
    />
  );
}
