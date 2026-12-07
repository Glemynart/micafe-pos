import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeTenantConfiguration } from "./runtime-identity";

test("asigna la identidad dedicada solo al proyecto staging revisado", () => {
  assert.equal(
    obtenerCuentaRuntimeTenantConfiguration("micafe-pos-staging"),
    "saas-tenant-configuration-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("Emulator y discovery local no necesitan identidad de nube", () => {
  assert.equal(obtenerCuentaRuntimeTenantConfiguration(undefined), undefined);
  assert.equal(obtenerCuentaRuntimeTenantConfiguration("demo-micafe-pos-staging"), undefined);
});

test("falla cerrado para producción y proyectos no revisados", () => {
  for (const projectId of ["micafe-pos", "micafe-pos-preview", "micafe-pos-dev", "toString", "__proto__", "constructor"]) {
    assert.throws(
      () => obtenerCuentaRuntimeTenantConfiguration(projectId),
      /TENANT_CONFIGURATION_RUNTIME_PROJECT_UNSUPPORTED/,
    );
  }
});
