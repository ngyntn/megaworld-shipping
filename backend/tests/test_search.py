from datetime import datetime, timedelta, timezone
from urllib.parse import quote
from test_access import make_staff


def check_search(b):
    a, other = make_staff(b, "erin"), make_staff(b, "frank")
    token, owner = a["token"], a["owner"]
    today = datetime.now(timezone(timedelta(hours=7))).date()
    day = lambda offset: (today + timedelta(days=offset)).isoformat()
    port = lambda code, name, **more: b.create("ports", {**owner, "code": code, "name": name, "active": True, **more}, token)
    pol = port("CAI_MEP", "Cái Mép", country_code="VN", can_be_pol=True)
    pod = port("DE_HAM", "Hamburg 100%", country_code="DE", can_be_pod=True, unlocode="DEHAM")
    route = b.create("routes", {**owner, "pol": pol["id"], "pod": pod["id"], "active": True}, token)
    carrier = b.create("carriers", {**owner, "code": "ONE", "name": "Đại Dương", "active": True}, token)
    assert "search_text" not in carrier, "The search column is internal"
    stored = lambda name, id: b.api(f"/api/collections/{name}/records/{id}", token=b.token)["search_text"]
    assert stored("carriers", carrier["id"]) == "one\ndai duong" and stored("ports", pol["id"]) == "cai mep\ncai_mep\n"
    b.update("ports", pol["id"], {"search_text": "forged"}, token, (200, 400))
    assert stored("ports", pol["id"]) == "cai mep\ncai_mep\n"

    def save(lines, start=0, end=30, revision=0, route=route, carrier=carrier, **more):
        return b.api("/api/megaworld/admin/rates", {"route": route["id"], "carrier": carrier["id"], "valid_from": day(start), "valid_to": day(end),
            "service_type": "direct", "transit_days": 18, "lines": [{"container_type": kind, "cost_price_cents": 1000, "margin_mode": "row",
                "margin_cents": 500, "expected_revision": revision} for kind in lines], **more}, token, 201)["items"]

    base = "/api/megaworld/admin/rates"
    listed = lambda query="", auth=token, expected=200: b.api(base + "?" + query, token=auth, expected=expected)
    save(["20GP", "40GP", "40HC"], internal_note="first")
    save(["20GP", "40GP"], revision=1, end=5, internal_note="PRIVATE")
    save(["20GP"], start=-20, end=-2, route=a["route"], carrier=a["carrier"])
    save(["40GP"], start=3, end=6, route=a["route"], carrier=a["carrier"])
    # Rows, not container lines: 40HC r1 | 20GP+40GP r1 | 20GP+40GP r2 | expired | upcoming.
    result = listed("tab=all")
    assert result["counts"] == {"current": 3, "soon": 1, "expired": 1, "history": 1, "all": 5}, result["counts"]
    assert sorted(len(row) for row in result["rows"]) == [1, 1, 1, 2, 2]
    soon = listed("tab=soon")["rows"][0]
    assert {line["container_type"] for line in soon} == {"20GP", "40GP"} and soon[0]["internal_note"] == "PRIVATE"
    assert soon[0]["sell_price_cents"] == 1500 and soon[0]["cost_price_cents"] == 1000 and soon[0]["is_current"] is True
    assert soon[0]["schedule_ids"] == [] and soon[0]["pol"] == "Cái Mép" and soon[0]["carrier_code"] == "ONE"
    pages = [listed(f"tab=all&per_page=2&page={page}") for page in (1, 2, 3)]
    assert [row[0]["id"] for page in pages for row in page["rows"]] == [row[0]["id"] for row in result["rows"]]
    assert pages[0]["pages"] == 3 and listed("tab=all&per_page=2&page=99")["page"] == 3

    total = lambda keyword, more="": listed(f"tab=all&q={quote(keyword)}{more}")["total"]
    for keyword in ["cai mep", "CÁI MÉP", "cai_mep", "deham", "ham", "one", "dai duong", "đại", "0%"]:
        assert total(keyword) == 3, keyword
    for keyword in ["100_", "%", "cai mep hamburg", "one dai", "nowhere"]:
        assert total(keyword) == (3 if keyword == "%" else 0), keyword
    assert total("  ") == 5 and total("one", "&carrier=" + a["carrier"]["id"]) == 0
    assert listed("tab=all&pol=" + pol["id"])["total"] == 3 and listed("tab=all&pol=unknown")["total"] == 0
    assert listed("tab=all&month=" + day(0)[:7])["total"] >= 3 and listed("tab=all&month=2001-02")["total"] == 0
    for query in ["month=2026-13", "tab=DROP", "sort=id", "per_page=101", "q=" + "x" * 201]:
        listed(query, expected=400)
    assert listed("tab=all", other["token"])["counts"]["all"] == 0
    b.api(base, expected=401)

    export = lambda body, auth=token, expected=200: b.api(base + "/export", body, auth, expected)
    assert export({"tab": "all"})["rows"] == result["rows"]
    pair = next(row for row in result["rows"] if len(row) == 2)
    assert export({"tab": "all", "ids": [pair[0]["id"]]})["rows"] == [pair]
    assert export({"tab": "all", "ids": [pair[0]["id"]]}, other["token"])["rows"] == []
    export({"ids": []}, expected=400)
    export({"ids": ["bad"]}, expected=400)
    b.api(base + "/export", {}, expected=401)
    counts = b.api("/api/megaworld/admin/carriers/rate-counts", token=token)["counts"]
    assert counts == {carrier["id"]: 3, a["carrier"]["id"]: 2}

    # Renaming a port is searchable at once: nothing is copied into the price tables.
    b.update("ports", pol["id"], {"name": "Gò Dầu"}, token)
    assert total("go dau") == 3 and total("cai mep") == 0

    schedules = "/api/megaworld/admin/schedules"
    voyage = {"route": route["id"], "carrier": carrier["id"], "etd": day(1), "eta": day(9), "service_type": "direct", "status": "scheduled", "expected_revision": 0}
    first = b.api(schedules, {**voyage, "vessel_name": "Hải Âu", "voyage": "123E"}, token, 201)
    b.api(schedules, {**voyage, "vessel_name": "Other", "voyage": "9W"}, token, 201)
    assert "search_text" not in first
    sailings = lambda keyword: b.api(f"{schedules}?per_page=1&q={quote(keyword)}", token=token)
    for keyword in ["hai au", "HẢI ÂU 123e", "123e go dau", "go dau hamburg", "100% one"]:
        found = sailings(keyword)
        assert found["items"] and found["total"] == found["pages"] == (2 if "hamburg" in keyword or "one" in keyword else 1), keyword
    assert sailings("nowhere")["total"] == 0
    b.api(f"{schedules}/{first['id']}", {**voyage, "vessel_name": "Renamed", "expected_revision": 1}, token, method="PATCH")
    assert sailings("hai au")["total"] == 0 and sailings("renamed")["total"] == 1
    b.api("/api/megaworld/storefronts/erin/schedules?q=other", expected=400)

    # Rows written before the column existed are filled by the migration.
    before = b.api(f"/api/collections/ports/records/{pol['id']}", token=b.token)
    b.stop()
    b.cli("migrate", "down", "1", input_text="y\n")
    b.cli("migrate", "up")
    b.start()
    after = b.api(f"/api/collections/ports/records/{pol['id']}", token=b.token)
    assert after == before and after["search_text"] == "go dau\ncai_mep\n"
    assert stored("schedules", first["id"]) == "renamed 123e"
    print("PASS: accent-free search columns and backfill, SQL price rows/tabs/paging/export and rate counts")
