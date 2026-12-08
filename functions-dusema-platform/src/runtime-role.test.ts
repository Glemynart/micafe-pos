import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";

test("el rol runtime contiene solo permisos Firestore comprobados", async () => {
  const path = resolve(import.meta.dirname, "../../iam/saas-dusema-platform-runtime-role.yaml");
  const role = await readFile(path, "utf8");
  const block = role.split("includedPermissions:")[1];
  assert.ok(block, "ROLE_PERMISSIONS_MISSING");
  const permissions = block
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^-\s+/, ""));

  assert.deepEqual(permissions, [
    "datastore.databases.get",
    "datastore.entities.get",
    "datastore.entities.list",
    "datastore.entities.create",
    "datastore.entities.update",
  ]);
  assert.doesNotMatch(role, /secretmanager\.|firebaseauth\.|\.delete/);
});
