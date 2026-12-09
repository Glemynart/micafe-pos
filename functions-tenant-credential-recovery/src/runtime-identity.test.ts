import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeTenantCredentialRecovery } from "./runtime-identity";

test("usa la cuenta runtime dedicada solo para el proyecto de staging revisado", () => {
  const email = obtenerCuentaRuntimeTenantCredentialRecovery("micafe-pos-staging");
  assert.equal(email, "saas-tenant-recovery-runtime@micafe-pos-staging.iam.gserviceaccount.com");
  const accountId = email?.split("@")[0] ?? "";
  assert.ok(accountId.length >= 6 && accountId.length <= 30);
  assert.match(accountId, /^[a-z]([-a-z0-9]*[a-z0-9])$/);
});

test("el discovery local sin proyecto y el Emulator no necesitan cuenta runtime real", () => {
  assert.equal(obtenerCuentaRuntimeTenantCredentialRecovery(undefined), undefined);
  assert.equal(obtenerCuentaRuntimeTenantCredentialRecovery("micafe-pos-staging", true), undefined);
});

test("reconoce la variable explícita del Functions Emulator", () => {
  const previous = process.env.FUNCTIONS_EMULATOR;
  process.env.FUNCTIONS_EMULATOR = "true";
  try {
    assert.equal(obtenerCuentaRuntimeTenantCredentialRecovery("micafe-pos"), undefined);
  } finally {
    if (previous === undefined) delete process.env.FUNCTIONS_EMULATOR;
    else process.env.FUNCTIONS_EMULATOR = previous;
  }
});

test("bloquea producción y todo proyecto real no revisado", () => {
  for (const projectId of ["micafe-pos", "micafe-pos-preview", "demo-micafe-pos-staging"]) {
    assert.throws(
      () => obtenerCuentaRuntimeTenantCredentialRecovery(projectId),
      /TENANT_CREDENTIAL_RECOVERY_RUNTIME_PROJECT_UNSUPPORTED/,
    );
  }
});
