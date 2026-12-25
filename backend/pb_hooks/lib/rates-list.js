// Admin price list. A "dòng giá" (row) groups the container lines saved together; rows are
// grouped, counted per tab and paged in SQL, so only the requested page leaves the database.
const v = require(__hooks + "/lib/validation.js");
const q = require(__hooks + "/lib/query.js");
const FILTERS = ["pol", "pod", "carrier", "month", "q", "tab"];

// Same rules as the status badge: an older revision is history; a latest revision is either
// expired or current (upcoming included), and "soon" when it ends within the warning window.
const TABS = {
  current: "is_current = 1 AND valid_to >= {:today}",
  soon: "is_current = 1 AND valid_to >= {:today} AND valid_from <= {:today} AND valid_to <= {:until}",
  expired: "is_current = 1 AND valid_to < {:today}",
  history: "is_current = 0",
  all: "1 = 1",
};
const LINES = " FROM rate_versions v JOIN rate_series s ON s.id = v.series LEFT JOIN rate_costs k ON k.rate_version = v.id ";
const NAMES = ` JOIN routes r ON r.id = s.route JOIN carriers c ON c.id = s.carrier
  JOIN ports pol ON pol.id = r.pol JOIN ports pod ON pod.id = r.pod `;
const SCHEDULE_IDS = `(SELECT json_group_array(l.schedule ORDER BY l.schedule) FROM rate_schedules l WHERE l.rate_version = v.id)`;
// Keep in step with rateGroupKey() in frontend/src/features/rates/utils.ts.
const GROUP = `route, carrier, valid_from, valid_to, is_current, revision, surcharges, trade_term, internal_note,
  local_charges, public_note, cargo_type, transit_days, service_type, schedule_ids`;

function where(query, params) {
  let sql = " WHERE v.owner = {:owner}";
  // Ports and carriers are resolved in the small catalog tables, not joined to every price line.
  for (const [key, condition] of [["pol", "s.route IN (SELECT id FROM routes WHERE pol = {:pol})"],
    ["pod", "s.route IN (SELECT id FROM routes WHERE pod = {:pod})"], ["carrier", "s.carrier = {:carrier}"]]) {
    if (!query[key]) continue;
    params[key] = v.text(query[key], key, 200);
    sql += " AND " + condition;
  }
  if (query.month) {
    if (!/^\d{4}-(0[1-9]|1[0-2])$/.test(query.month)) throw new BadRequestError("month must use YYYY-MM.");
    params.month_start = query.month + "-01";
    params.month_end = query.month + "-31"; // Days are stored as text, so this bounds any month.
    sql += " AND v.valid_from <= {:month_end} AND v.valid_to >= {:month_start}";
  }
  const search = require(__hooks + "/lib/text-search.js");
  if (search.bind(query.q, params)) {
    sql += ` AND (s.carrier IN (SELECT id FROM carriers WHERE owner = {:owner} AND ${search.contains("search_text")})
      OR s.route IN (SELECT r.id FROM routes r JOIN ports p ON p.id IN (r.pol, r.pod) WHERE r.owner = {:owner} AND ${search.contains("p.search_text")}))`;
  }
  return sql;
}

function prepare(app, owner, query) {
  const tab = query.tab || "current";
  if (!Object.keys(TABS).includes(tab)) throw new BadRequestError("Invalid tab.");
  const settings = app.findRecordsByFilter("staff_settings", "owner = {:owner}", "", 1, 0, { owner });
  const warning = settings.length ? settings[0].getInt("expiry_warning_days") : 7;
  const today = v.today();
  const params = { owner, today, until: new Date(Date.parse(today) + warning * 86400000).toISOString().slice(0, 10) };
  // position = first line of the row in the newest-first order.
  const rows = `WITH lines AS (SELECT v.id, s.route, s.carrier, v.valid_from, v.valid_to, v.is_current, v.revision, v.surcharges,
      v.trade_term, COALESCE(k.internal_note, '') AS internal_note, v.local_charges, v.public_note, v.cargo_type, v.transit_days,
      v.service_type, ${SCHEDULE_IDS} AS schedule_ids, ROW_NUMBER() OVER (ORDER BY v.created DESC, v.revision DESC, v.id) AS position
      ${LINES} ${where(query, params)}),
    price_rows AS MATERIALIZED (SELECT MIN(position) AS position, is_current, valid_from, valid_to, json_group_array(id ORDER BY position) AS ids
      FROM lines GROUP BY ${GROUP}) `;
  return { tab, warning, today, params, rows };
}

/** Full details of the given rows (arrays of version ids), keeping their order. */
function details(app, owner, groups) {
  const lines = q.rows(app, `SELECT v.id, v.series, v.revision, v.is_current, v.sell_price_cents, v.surcharges, v.trade_term,
      v.local_charges, v.public_note, v.cargo_type, v.transit_days, v.service_type, v.created, v.valid_from, v.valid_to,
      s.route, s.carrier, s.container_type, pol.name AS pol, pod.name AS pod, pol.code AS pol_code, pod.code AS pod_code,
      c.code AS carrier_code, c.name AS carrier_name, COALESCE(k.cost_price_cents, 0) AS cost_price_cents,
      COALESCE(k.margin_cents, 0) AS margin_cents, COALESCE(k.internal_note, '') AS internal_note, ${SCHEDULE_IDS} AS schedule_ids
      ${LINES} ${NAMES} WHERE v.owner = {:owner} AND v.id IN (SELECT value FROM json_each({:ids}))`,
  { owner, ids: JSON.stringify([].concat(...groups)) },
  { id: "", series: "", revision: 0, is_current: false, sell_price_cents: 0, surcharges: "", trade_term: "", local_charges: "",
    public_note: "", cargo_type: "", transit_days: 0, service_type: "", created: "", valid_from: "", valid_to: "", route: "",
    carrier: "", container_type: "", pol: "", pod: "", pol_code: "", pod_code: "", carrier_code: "", carrier_name: "",
    cost_price_cents: 0, margin_cents: 0, internal_note: "", schedule_ids: "" });
  const byId = {};
  for (const line of lines) byId[line.id] = Object.assign({}, line, { schedule_ids: JSON.parse(line.schedule_ids) });
  return groups.map((ids) => ids.map((id) => byId[id]).filter(Boolean)).filter((row) => row.length);
}

function list(app, owner, query) {
  const options = q.paging(query, FILTERS);
  const { tab, warning, today, params, rows } = prepare(app, owner, query);
  const names = Object.keys(TABS), model = { ids: "" };
  names.forEach((name) => { model[name] = 0; });
  // Counts and page come from one statement: rows are grouped once, and a page past the end shows the last one.
  const found = q.rows(app, rows + `, stats AS (SELECT ${names.map((name) => `COUNT(CASE WHEN ${TABS[name]} THEN 1 END) AS "${name}"`).join(", ")} FROM price_rows)
    SELECT stats.*, COALESCE(p.ids, '') AS ids FROM stats LEFT JOIN (SELECT ids, position FROM price_rows WHERE ${TABS[tab]} ORDER BY position
      LIMIT {:size} OFFSET (SELECT MAX(0, MIN({:page}, ("${tab}" + {:size} - 1) / {:size}) - 1) * {:size} FROM stats)) p ON 1 = 1 ORDER BY p.position`,
  Object.assign({ size: options.size, page: options.page }, params), model);
  const counts = {};
  names.forEach((name) => { counts[name] = found[0][name]; });
  const total = counts[tab], pages = Math.max(1, Math.ceil(total / options.size)), page = Math.min(options.page, pages);
  const groups = found.filter((row) => row.ids).map((row) => JSON.parse(row.ids));
  return { rows: details(app, owner, groups), counts, total, page, pages, per_page: options.size, today, expiry_warning_days: warning };
}

/** Every row of the tab, or only the rows containing one of the selected line ids. */
function exportRows(app, owner, body) {
  v.keys(body, [...FILTERS, "ids"]);
  const { tab, params, rows } = prepare(app, owner, body);
  let selected = "";
  if (body.ids !== undefined) {
    if (!Array.isArray(body.ids) || !body.ids.length || body.ids.length > 1000) throw new BadRequestError("Provide 1–1000 ids.");
    params.selected = JSON.stringify(body.ids.map((id) => v.id(id, "id")));
    selected = " AND EXISTS (SELECT 1 FROM json_each(price_rows.ids) line WHERE line.value IN (SELECT value FROM json_each({:selected})))";
  }
  const groups = q.rows(app, rows + `SELECT ids FROM price_rows WHERE ${TABS[tab]}${selected} ORDER BY position`, params, { ids: "" })
    .map((row) => JSON.parse(row.ids));
  const result = details(app, owner, groups);
  if ([].concat(...result).length !== [].concat(...groups).length) throw new ApiError(409, "Prices changed while exporting; try again.");
  return { rows: result };
}

module.exports = { list, exportRows };
