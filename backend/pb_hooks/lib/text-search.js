// Normalized search columns: lower case, no Vietnamese accents ("cai mep" finds "Cái Mép").
// Values are joined by a line break so a keyword cannot match across two of them; the first
// line is the main label (port name / carrier code). Vessel and voyage read as one phrase.
const SOURCES = {
  ports: { fields: ["name", "code", "unlocode"], separator: "\n" },
  carriers: { fields: ["code", "name"], separator: "\n" },
  schedules: { fields: ["vessel_name", "voyage"], separator: " " },
};

function fold(value) {
  return String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d")
    .toLowerCase().replace(/\s+/g, " ").trim();
}

function index(record) {
  const source = SOURCES[record.collection().name];
  record.set("search_text", source.fields.map((field) => fold(record.getString(field))).join(source.separator));
}

/** Binds the keyword as {:keyword}; false when there is nothing to search for. */
function bind(keyword, params) {
  params.keyword = fold(require(__hooks + "/lib/validation.js").text(keyword, "q", 200));
  return params.keyword !== "";
}

/** SQL for "this expression contains the keyword"; instr() has no wildcards to escape. */
const contains = (sql) => `instr(${sql}, {:keyword}) > 0`;

/** The main label of a search column: its first line. */
const label = (alias) => `substr(${alias}.search_text, 1, instr(${alias}.search_text || char(10), char(10)) - 1)`;

module.exports = { fold, index, bind, contains, label };
