import assert from "node:assert/strict";
import test from "node:test";
import { matchesKeyword } from "../src/features/rates/search.ts";

test("price search ignores accents and case, and matches port codes", () => {
  const values = ["MSC", "Cái Mép", "CAI_MEP", "Đà Nẵng", "USLAX"];
  for (const keyword of ["cai mep", "CÁI MÉP", "da nang", "đà", "uslax", "lax", "cai_mep", "", "  "])
    assert.ok(matchesKeyword(values, keyword), keyword);
  assert.ok(!matchesKeyword(values, "hamburg"));
  assert.ok(!matchesKeyword([undefined, ""], "a"));
});
