import type PocketBase from "pocketbase";
import type { RecordModel } from "pocketbase";

/**
 * Public URL of a carrier logo uploaded on the "Hãng tàu & cảng" page.
 * pb.files.getURL() silently returns "" when the record lacks collectionId/collectionName
 * (e.g. queries using `fields`), so the collection is always filled in here.
 */
export function carrierLogoUrl(pb: PocketBase, carrier: { id: string; logo?: string }) {
  return publicFileUrl(pb, "carriers", carrier.id, carrier.logo);
}

/** Small square version of the signed-in staff member's picture, "" when none is uploaded. */
export function staffAvatarUrl(pb: PocketBase, staff: { id: string; avatar?: string }) {
  return publicFileUrl(pb, "staff", staff.id, staff.avatar, { thumb: "160x160" });
}

function publicFileUrl(pb: PocketBase, collectionName: string, id: string, file?: string, query?: { thumb: string }) {
  if (!file) return "";
  const url = pb.files.getURL({ id, collectionName } as RecordModel, file, query);
  // The server talks to PocketBase over an internal address; browsers need the public one.
  const publicBase = process.env.POCKETBASE_PUBLIC_URL?.replace(/\/+$/, "");
  const internalBase = pb.baseURL.replace(/\/+$/, "");
  return publicBase && url.startsWith(internalBase) ? publicBase + url.slice(internalBase.length) : url;
}

/** Map carrier id and code → logo URL, for data sources that only return carrier codes or ids. */
export async function getCarrierLogos(pb: PocketBase) {
  const carriers = await pb.collection("carriers").getFullList({ fields: "id,code,logo", requestKey: null });
  const logos = new Map<string, string>();
  for (const carrier of carriers) {
    const url = carrierLogoUrl(pb, { id: carrier.id, logo: carrier.logo });
    logos.set(carrier.id, url);
    logos.set(String(carrier.code), url);
  }
  return logos;
}
