/// <reference path="../pb_data/types.d.ts" />
migrate((app) => {
  const staff = app.findCollectionByNameOrId("staff");
  staff.fields.add(new FileField({ name: "avatar", maxSelect: 1, maxSize: 2097152,
    mimeTypes: ["image/png", "image/jpeg", "image/webp"], thumbs: ["160x160"] }));
  app.save(staff);
}, (app) => {
  const staff = app.findCollectionByNameOrId("staff");
  staff.fields.removeByName("avatar");
  app.save(staff);
});
