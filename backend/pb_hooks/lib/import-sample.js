// Example rows for the rate import template, built from the staff member's own catalog so they pass validation.
const v = require(__hooks + "/lib/validation.js");
const SIZE = 10;
const CONTAINERS = ["20GP", "40GP", "40HC"];
const COSTS = { "20GP": 1450, "40GP": 1850, "40HC": 1900 };

function active(app, collection, owner) {
  return app.findRecordsByFilter(collection, "owner = {:owner} && active = true", "code", 500, 0, { owner });
}

function combinations(app, owner) {
  const ports = {};
  for (const port of active(app, "ports", owner)) ports[port.id] = port.getString("code");
  const carriers = active(app, "carriers", owner);
  const routes = app.findRecordsByFilter("routes", "owner = {:owner} && active = true", "", 100, 0, { owner })
    .filter((route) => ports[route.getString("pol")] && ports[route.getString("pod")]);
  const picked = [], seen = new Set();
  const total = routes.length * carriers.length * CONTAINERS.length;
  // Unpriced combinations first, so importing the sample does not replace a real price when avoidable.
  for (const allowPriced of [false, true]) {
    for (let index = 0; index < total && picked.length < SIZE; index++) {
      // Visits every route/carrier/container exactly once, varying all three from row to row.
      const r = index % routes.length, step = Math.floor(index / routes.length);
      const c = (step + r) % carriers.length;
      const route = routes[r], carrier = carriers[c];
      const container = CONTAINERS[(Math.floor(step / carriers.length) + r + c) % CONTAINERS.length];
      const key = [route.id, carrier.id, container].join("/");
      if (seen.has(key)) continue;
      const priced = app.findRecordsByFilter("rate_series", "owner = {:owner} && route = {:route} && carrier = {:carrier} && container_type = {:container}",
        "", 1, 0, { owner, route: route.id, carrier: carrier.id, container }).length > 0;
      if (priced && !allowPriced) continue;
      seen.add(key);
      picked.push({ carrier: carrier.getString("code"), pol: ports[route.getString("pol")], pod: ports[route.getString("pod")], container });
    }
  }
  return picked;
}

function rows(app, owner) {
  const from = v.today();
  const to = new Date(Date.parse(from) + 30 * 86400000).toISOString().slice(0, 10);
  let items = combinations(app, owner);
  // An empty catalog still gets one row that shows the expected format.
  if (!items.length) items = [{ carrier: "ONE", pol: "CAT_LAI", pod: "USLAX", container: "40HC" }];
  return items.map((item, index) => [item.carrier, item.pol, item.pod, item.container,
    String(COSTS[item.container] + index * 25), "150", from, to, "direct", String(18 + (index % 5)), "FOB", "GC",
    "THC 210", "LSS 80", "Ghi chú cho khách", "Ghi chú nội bộ"]);
}

module.exports = { rows };
