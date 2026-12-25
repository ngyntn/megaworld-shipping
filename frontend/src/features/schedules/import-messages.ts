const messages: [RegExp, string][] = [
  [/Unknown or inactive carriers/, "Mã hãng tàu không có trong danh mục"],
  [/Unknown or inactive ports/, "Mã cảng không có trong danh mục"],
  [/Invalid export route/, "POL phải là cảng Việt Nam, POD phải là cảng đến khác POL"],
  [/Route is inactive/, "Tuyến này đang ngừng hoạt động"],
  [/Duplicate schedule/, "Trùng chuyến với dòng khác"],
  [/vessel_name/, "Thiếu tên tàu hoặc tên quá dài"],
  [/voyage/, "Số chuyến quá dài"],
  [/ETA must not precede/, "ETA trước ETD"],
  [/^etd /, "ETD không hợp lệ (YYYY-MM-DD)"],
  [/^eta /, "ETA không hợp lệ (YYYY-MM-DD)"],
  [/service_type/, "Dịch vụ phải là direct hoặc transit"],
  [/transshipment_port is required/, "Chuyến transit cần cảng chuyển tải"],
  [/Leave transshipment_port empty/, "Chuyến direct không có cảng chuyển tải"],
  [/transshipment_port/, "Tên cảng chuyển tải quá dài"],
  [/public_note/, "Ghi chú quá dài"],
];
export const scheduleImportMessage = (message: string) => messages.find(([pattern]) => pattern.test(message))?.[1] ?? message;
