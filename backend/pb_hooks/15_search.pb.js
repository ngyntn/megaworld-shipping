/// <reference path="../pb_data/types.d.ts" />
// Every write path (records API, forms, Excel import, seed) goes through these model hooks.
onRecordCreate((e) => {
  require(__hooks + "/lib/text-search.js").index(e.record);
  e.next();
}, "ports", "carriers", "schedules");

onRecordUpdate((e) => {
  require(__hooks + "/lib/text-search.js").index(e.record);
  e.next();
}, "ports", "carriers", "schedules");
