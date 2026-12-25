/// <reference path="../pb_data/types.d.ts" />
// Accent-free, lower-case search columns. pb_hooks/15_search.pb.js keeps them up to date;
// this migration only fills existing rows (raw SQL, so `updated` and revisions stay untouched).
migrate((app) => {
  // Frozen copy of lib/text-search.js: a released migration must not change with the hooks.
  const fold = (value) => String(value || "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/[đĐ]/g, "d").toLowerCase().replace(/\s+/g, " ").trim();
  const sources = { ports: [["name", "code", "unlocode"], "\n"], carriers: [["code", "name"], "\n"], schedules: [["vessel_name", "voyage"], " "] };
  for (const table of Object.keys(sources)) {
    const collection = app.findCollectionByNameOrId(table);
    collection.fields.add(new TextField({ name: "search_text", hidden: true }));
    if (table === "schedules") collection.addIndex("idx_schedule_owner_etd", false, "owner, etd, id", "");
    app.save(collection);
    const [fields, separator] = sources[table];
    const model = { id: "" };
    fields.forEach((field) => { model[field] = ""; });
    const rows = arrayOf(new DynamicModel(model));
    app.db().newQuery("SELECT id, " + fields.join(", ") + " FROM " + table).all(rows);
    for (const row of rows) {
      app.db().newQuery("UPDATE " + table + " SET search_text = {:text} WHERE id = {:id}")
        .bind({ id: row.id, text: fields.map((field) => fold(row[field])).join(separator) }).execute();
    }
  }
}, (app) => {
  for (const table of ["schedules", "carriers", "ports"]) {
    const collection = app.findCollectionByNameOrId(table);
    if (table === "schedules") collection.removeIndex("idx_schedule_owner_etd");
    collection.fields.removeByName("search_text");
    app.save(collection);
  }
});
