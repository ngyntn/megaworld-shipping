import "server-only";
import { RATE_PAGE_SIZE } from "@/lib/pagination";
import { requireSession } from "@/features/auth/services/session";
import { exportRows } from "@/features/excel-export/selection";
import type { ExportRequest } from "@/features/excel-export/types";
import { getCatalog } from "./catalog";
import type { Container, RateList, RateRecord } from "../types";

const ENDPOINT = "/api/megaworld/admin/rates";
const TABS = ["current", "soon", "expired", "history", "all"];
type Params = Record<string, string | undefined>;

/** A container line as returned by the backend (lib/rates-list.js). */
type ApiLine = Omit<RateRecord, "polCode" | "podCode" | "carrierCode" | "carrierName" | "carrierLogoUrl" | "container_type"> & {
  pol_code: string;
  pod_code: string;
  carrier_code: string;
  carrier_name: string;
  container_type: Container;
};
type ApiPage = {
  rows: ApiLine[][];
  counts: Record<string, number>;
  total: number;
  page: number;
  pages: number;
  per_page: number;
  today: string;
  expiry_warning_days: number;
};

/** URL params are free text: keep what the backend accepts, ignore the rest. */
function filtersOf(params: Params) {
  const filters: Record<string, string> = { tab: TABS.includes(params.tab || "") ? params.tab! : "current" };
  for (const key of ["pol", "pod", "carrier", "q"]) {
    const value = params[key]?.trim().slice(0, 200);
    if (value) filters[key] = value;
  }
  if (/^\d{4}-(0[1-9]|1[0-2])$/.test(params.month || "")) filters.month = params.month!;
  return filters;
}

function toRecord({ pol_code, pod_code, carrier_code, carrier_name, ...line }: ApiLine, logos: Map<string, string>): RateRecord {
  return {
    ...line,
    polCode: pol_code,
    podCode: pod_code,
    carrierCode: carrier_code,
    carrierName: carrier_name,
    carrierLogoUrl: logos.get(line.carrier) || "",
  };
}

/** One page of price rows. Tab counts and pages are in "dòng giá" (grouped rows), not container lines. */
export async function getRates(params: Params): Promise<RateList> {
  const { pb } = await requireSession();
  const page = Math.min(10000, Math.max(1, Number.parseInt(params.page || "1", 10) || 1));
  const [catalog, result] = await Promise.all([
    getCatalog(),
    pb.send<ApiPage>(ENDPOINT, { query: { ...filtersOf(params), page, per_page: RATE_PAGE_SIZE }, requestKey: null }),
  ]);
  const logos = new Map(catalog.carriers.map((c) => [c.id, c.logoUrl]));
  return {
    items: result.rows.flat().map((line) => toRecord(line, logos)),
    total: result.total,
    pages: result.pages,
    page: result.page,
    pageSize: result.per_page,
    counts: result.counts,
    today: result.today,
    warningDays: result.expiry_warning_days,
  };
}

/** Price lines for an Excel file: the whole tab, or only the rows that were ticked. */
export async function getExportRates(request: ExportRequest): Promise<RateRecord[]> {
  const { pb } = await requireSession();
  const { rows } = await pb.send<{ rows: ApiLine[][] }>(`${ENDPOINT}/export`, {
    method: "POST",
    body: { ...filtersOf(request.filters), ...(request.scope === "selected" && { ids: request.ids }) },
    requestKey: null,
  });
  return exportRows(rows, request).flat().map((line) => toRecord(line, new Map()));
}
