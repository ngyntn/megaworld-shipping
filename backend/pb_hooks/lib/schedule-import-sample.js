// Example rows for the schedule import template, built from the staff member's own catalog so they pass validation.
const v = require(__hooks + "/lib/validation.js");
const SIZE = 10;

const active = (app, collection, owner) => app.findRecordsByFilter(collection, "owner = {:owner} && active = true", "code", 500, 0, { owner });
const day = (offset) => new Date(Date.parse(v.today()) + offset * 86400000).toISOString().slice(0, 10);

function rows(app, owner) {
  const ports = {};
  for (const port of active(app, "ports", owner)) ports[port.id] = port;
  const carriers = active(app, "carriers", owner).map((carrier) => carrier.getString("code"));
  const routes = app.findRecordsByFilter("routes", "owner = {:owner} && active = true", "", 100, 0, { owner })
    .map((route) => ({ pol: ports[route.getString("pol")], pod: ports[route.getString("pod")] }))
    .filter(({ pol, pod }) => pol && pod && pol.getBool("can_be_pol") && pol.getString("country_code") === "VN" && pod.getBool("can_be_pod"))
    .map(({ pol, pod }) => ({ pol: pol.getString("code"), pod: pod.getString("code") }));
  const ready = carriers.length && routes.length;
  // An empty catalog still gets one row that shows the expected format.
  return Array.from({ length: ready ? SIZE : 1 }, (_, index) => {
    const carrier = ready ? carriers[index % carriers.length] : "ONE";
    const route = ready ? routes[index % routes.length] : { pol: "CAT_LAI", pod: "USLAX" };
    const transit = index % 5 === 4;
    return [carrier, route.pol, route.pod, "SAMPLE VESSEL " + (index + 1), String(101 + index) + "E", day(7 + index), day(25 + index),
      transit ? "transit" : "direct", transit ? "SINGAPORE" : "", "Ghi chú cho khách"];
  });
}

module.exports = { rows };
