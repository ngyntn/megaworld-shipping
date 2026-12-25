// Header and edited-row handling shared by the workbook imports.
const v = require(__hooks + "/lib/validation.js");

// Template titles mark required columns; the mark is not part of the column name.
function titles(columns, required) {
  return columns.map((key) => required.includes(key) ? key + " (Bắt buộc)" : key);
}

function headers(row, columns, required) {
  const values = row.map((value) => value.replace(/\s*\([^)]*\)\s*$/, ""));
  if (new Set(values).size !== values.length || values.some((key) => !columns.includes(key)) || required.some((key) => !values.includes(key))) {
    throw new BadRequestError("Invalid workbook headers; use the import template.");
  }
  return values;
}

// Rows edited on the review screen come back as {row, values: {header: text}}.
function edited(rows, columns) {
  if (!Array.isArray(rows) || !rows.length || rows.length > 500) throw new BadRequestError("Provide 1–500 rows.");
  return [{ row: 1, values: columns }].concat(rows.map((item) => {
    v.keys(item, ["row", "values"]);
    if (!Number.isInteger(item.row) || item.row < 1) throw new BadRequestError("Invalid row number.");
    v.keys(item.values, columns);
    return { row: item.row, values: columns.map((key) => v.text(item.values[key], key, 8000).trim()) };
  }));
}

// Data rows of an uploaded workbook, or of the edited rows sent back by the review screen.
function source(body, columns) {
  if (body.rows === undefined) return require(__hooks + "/lib/excel.js").read(body);
  v.keys(body, ["file_name", "rows"]);
  if (typeof body.file_name !== "string" || body.file_name.length > 255) throw new BadRequestError("Provide an XLSX file name.");
  return edited(body.rows, columns);
}

// Cell text keyed by header, returned so the review screen can show and edit every column.
function cells(rows, keys) {
  return rows.slice(1).map((row) => ({ row: row.row,
    values: keys.reduce((all, key, index) => { all[key] = row.values[index] || ""; return all; }, {}) }));
}

module.exports = { titles, headers, source, cells };
