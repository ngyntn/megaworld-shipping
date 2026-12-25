/// <reference path="../pb_data/types.d.ts" />
routerAdd("POST", "/api/megaworld/admin/rates", (e) => {
  e.response.header().set("Cache-Control", "no-store");
  const owner = require(__hooks + "/lib/security.js").staff(e);
  const result = require(__hooks + "/lib/rates-save.js").save(e.app, owner, e.requestInfo().body);
  return e.json(201, result);
}, $apis.requireAuth("staff"), $apis.bodyLimit(65536));

routerAdd("GET", "/api/megaworld/admin/rates", (e) => {
  e.response.header().set("Cache-Control", "no-store");
  const owner = require(__hooks + "/lib/security.js").staff(e);
  return e.json(200, require(__hooks + "/lib/rates-list.js").list(e.app, owner, e.requestInfo().query));
}, $apis.requireAuth("staff"));

// POST because a selection can hold up to 1000 ids; it only reads.
routerAdd("POST", "/api/megaworld/admin/rates/export", (e) => {
  e.response.header().set("Cache-Control", "no-store");
  const owner = require(__hooks + "/lib/security.js").staff(e);
  return e.json(200, require(__hooks + "/lib/rates-list.js").exportRows(e.app, owner, e.requestInfo().body));
}, $apis.requireAuth("staff"), $apis.bodyLimit(65536));

routerAdd("GET", "/api/megaworld/admin/rates/{id}/duplicate", (e) => {
  e.response.header().set("Cache-Control", "no-store");
  const owner = require(__hooks + "/lib/security.js").staff(e);
  return e.json(200, require(__hooks + "/lib/rates-save.js").duplicate(e.app, owner, e.request.pathValue("id")));
}, $apis.requireAuth("staff"));
