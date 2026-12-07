import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeTenantProfile } from "./runtime-identity";

test("asigna la identidad dedicada de staging al proyecto de staging", () => {
  assert.equal(
    obtenerCuentaRuntimeTenantProfile("micafe-pos-staging"),
    "saas-tenant-profile-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("asigna la identidad dedicada de producción únicamente al proyecto productivo", () => {
  assert.equal(
    obtenerCuentaRuntimeTenantProfile("micafe-pos"),
    "saas-tenant-profile-runtime@micafe-pos.iam.gserviceaccount.com",
  );
});

test("Emulator y discovery local no necesitan identidad de nube", () => {
  assert.equal(obtenerCuentaRuntimeTenantProfile(undefined), undefined);
  assert.equal(obtenerCuentaRuntimeTenantProfile("demo-micafe-pos-staging"), undefined);
});

test("bloquea proyectos no revisados", () => {
  for (const projectId of ["micafe-pos-preview", "micafe-pos-dev", "toString", "__proto__", "constructor"]) {
    assert.throws(
      () => obtenerCuentaRuntimeTenantProfile(projectId),
      /TENANT_PROFILE_RUNTIME_PROJECT_UNSUPPORTED/,
    );
  }
});
