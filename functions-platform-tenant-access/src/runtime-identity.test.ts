import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimePlatformTenantAccess } from "./runtime-identity";

test("usa la cuenta runtime dedicada solo para el proyecto de staging revisado", () => {
  assert.equal(
    obtenerCuentaRuntimePlatformTenantAccess("micafe-pos-staging"),
    "saas-platform-tenant-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("emuladores y discovery local no necesitan una cuenta runtime real", () => {
  assert.equal(obtenerCuentaRuntimePlatformTenantAccess(undefined), undefined);
  assert.equal(obtenerCuentaRuntimePlatformTenantAccess("demo-micafe-pos-staging"), undefined);
});

test("bloquea producción y cualquier proyecto no revisado", () => {
  assert.throws(
    () => obtenerCuentaRuntimePlatformTenantAccess("micafe-pos"),
    /PLATFORM_TENANT_ACCESS_RUNTIME_PROJECT_UNSUPPORTED/,
  );
  assert.throws(
    () => obtenerCuentaRuntimePlatformTenantAccess("micafe-pos-preview"),
    /PLATFORM_TENANT_ACCESS_RUNTIME_PROJECT_UNSUPPORTED/,
  );
});
