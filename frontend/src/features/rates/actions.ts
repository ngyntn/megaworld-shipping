"use server";
import { revalidatePath } from "next/cache";
import { requireSession } from "@/features/auth/services/session";
import { getTarget } from "./services/queries";
import { validateRateInput } from "./schemas/rate-input";
import { rateError } from "./services/errors";
import { getRateHistory } from "./services/history";
import { getRateEditor } from "./services/editor";
import type {
  ActionResult,
  RateInput,
  TargetState,
  RateEditorData,
} from "./types";
export async function loadRateEditor(id: string | null, duplicate: boolean): Promise<ActionResult<RateEditorData>> {
  await requireSession();
  if (id !== null && !/^[a-z0-9]{15}$/.test(id)) return { error: "Mã dòng giá không hợp lệ." };
  try { return { data: await getRateEditor(id ?? undefined, duplicate) }; }
  catch (error) { return rateError(error); }
}
export async function loadHistory(series: string, page: number): Promise<ActionResult<Awaited<ReturnType<typeof getRateHistory>>>> {
  await requireSession();
  if (!/^[a-z0-9]{15}$/.test(series) || !Number.isInteger(page) || page < 1) return { error: "Thông tin lịch sử không hợp lệ." };
  try { return { data: await getRateHistory(series, page) }; }
  catch (error) { return rateError(error); }
}
export async function loadTarget(
  route: string,
  carrier: string,
): Promise<ActionResult<TargetState>> {
  await requireSession();
  try {
    return { data: await getTarget(route, carrier) };
  } catch (e) {
    return rateError(e);
  }
}
export async function saveRate(
  input: RateInput,
): Promise<ActionResult<{ id: string }>> {
  const { pb } = await requireSession();
  try {
    validateRateInput(input);
    const result = await pb.send<{ items: { id: string }[] }>(
      "/api/megaworld/admin/rates",
      { method: "POST", body: input },
    );
    revalidatePath("/admin/rates");
    revalidatePath("/admin/dashboard");
    return { data: { id: result.items[0].id } };
  } catch (e) {
    return rateError(e);
  }
}
