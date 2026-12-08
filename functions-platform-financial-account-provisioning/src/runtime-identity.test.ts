import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeFinancialAccountProvisioning } from "./runtime-identity";

test("usa la cuenta runtime dedicada únicamente en staging revisado", () => {
  assert.equal(
    obtenerCuentaRuntimeFinancialAccountProvisioning("micafe-pos-staging"),
    "saas-platform-financial-account-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("emuladores y discovery local no requieren identidad cloud", () => {
  assert.equal(obtenerCuentaRuntimeFinancialAccountProvisioning(undefined), undefined);
  assert.equal(obtenerCuentaRuntimeFinancialAccountProvisioning("demo-micafe-pos-staging"), undefined);
});

test("falla cerrado para producción y proyectos no revisados", () => {
  assert.throws(
    () => obtenerCuentaRuntimeFinancialAccountProvisioning("micafe-pos"),
    /PLATFORM_FINANCIAL_ACCOUNT_RUNTIME_PROJECT_UNSUPPORTED/,
  );
  assert.throws(
    () => obtenerCuentaRuntimeFinancialAccountProvisioning("micafe-pos-preview"),
    /PLATFORM_FINANCIAL_ACCOUNT_RUNTIME_PROJECT_UNSUPPORTED/,
  );
});
