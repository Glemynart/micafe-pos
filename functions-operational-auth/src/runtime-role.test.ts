import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { resolve } from "node:path";
import test from "node:test";

async function permissionsFrom(path: string): Promise<string[]> {
  const role = await readFile(path, "utf8");
  const block = role.split("includedPermissions:")[1];
  assert.ok(block, "ROLE_PERMISSIONS_MISSING");
  return block
    .trim()
    .split(/\r?\n/)
    .map((line) => line.trim().replace(/^-\s+/, ""));
}

test("el rol runtime contiene solo operaciones necesarias de Firestore y Firebase Auth", async () => {
  const path = resolve(import.meta.dirname, "../../iam/saas-operational-auth-runtime-role.yaml");
  assert.deepEqual(await permissionsFrom(path), [
    "datastore.databases.get",
    "datastore.entities.get",
    "datastore.entities.list",
    "datastore.entities.update",
    "firebaseauth.users.get",
    "firebaseauth.users.update",
  ]);
});

test("el firmante separado concede únicamente signBlob y no tokens amplios", async () => {
  const path = resolve(import.meta.dirname, "../../iam/saas-operational-auth-token-signing-role.yaml");
  const role = await readFile(path, "utf8");
  assert.deepEqual(await permissionsFrom(path), ["iam.serviceAccounts.signBlob"]);
  assert.doesNotMatch(role, /getAccessToken|getOpenIdToken|implicitDelegation|signJwt/);
});
