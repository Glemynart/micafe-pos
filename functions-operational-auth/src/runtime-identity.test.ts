import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeOperationalAuth } from "./runtime-identity";

test("usa la cuenta runtime dedicada solo para el proyecto de staging revisado", () => {
  assert.equal(
    obtenerCuentaRuntimeOperationalAuth("micafe-pos-staging"),
    "saas-operational-auth-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("emuladores y discovery local no necesitan una cuenta runtime real", () => {
  assert.equal(obtenerCuentaRuntimeOperationalAuth(undefined), undefined);
  assert.equal(obtenerCuentaRuntimeOperationalAuth("demo-micafe-pos-staging"), undefined);
});

test("bloquea producción y cualquier proyecto real no revisado", () => {
  assert.throws(
    () => obtenerCuentaRuntimeOperationalAuth("micafe-pos"),
    /OPERATIONAL_AUTH_RUNTIME_PROJECT_UNSUPPORTED/,
  );
  assert.throws(
    () => obtenerCuentaRuntimeOperationalAuth("micafe-pos-preview"),
    /OPERATIONAL_AUTH_RUNTIME_PROJECT_UNSUPPORTED/,
  );
});
