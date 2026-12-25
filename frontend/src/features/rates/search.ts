/** Lower case without Vietnamese accents, so "cai mep" matches "Cái Mép". */
export function foldText(value: string) {
  return value.normalize("NFD").replace(/\p{M}/gu, "").replace(/đ/gi, "d").toLowerCase();
}

/** True when any of the values contains the keyword, ignoring case and accents. */
export function matchesKeyword(values: unknown[], keyword: string) {
  const wanted = foldText(keyword.trim());
  return !wanted || values.some((value) => foldText(String(value ?? "")).includes(wanted));
}
