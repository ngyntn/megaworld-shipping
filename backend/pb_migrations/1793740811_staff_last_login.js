/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const staff = app.findCollectionByNameOrId("staff");
  staff.fields.add(new DateField({ name: "last_login" }));
  app.save(staff);
}, (app) => {
  const staff = app.findCollectionByNameOrId("staff");
  staff.fields.removeByName("last_login");
  app.save(staff);
});
