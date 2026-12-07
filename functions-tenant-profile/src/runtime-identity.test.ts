import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeTenantProfile } from "./runtime-identity";

test("asigna la identidad dedicada únicamente al proyecto de staging aprobado", () => {
  assert.equal(
    obtenerCuentaRuntimeTenantProfile("micafe-pos-staging"),
    "saas-tenant-profile-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("Emulator y discovery local no necesitan identidad de nube", () => {
  assert.equal(obtenerCuentaRuntimeTenantProfile(undefined), undefined);
  assert.equal(obtenerCuentaRuntimeTenantProfile("demo-micafe-pos-staging"), undefined);
});

test("bloquea producción y proyectos no revisados", () => {
  for (const projectId of ["micafe-pos", "micafe-pos-preview"]) {
    assert.throws(
      () => obtenerCuentaRuntimeTenantProfile(projectId),
      /TENANT_PROFILE_RUNTIME_PROJECT_UNSUPPORTED/,
    );
  }
});
