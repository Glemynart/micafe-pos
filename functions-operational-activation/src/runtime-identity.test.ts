import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeOperationalActivation } from "./runtime-identity";

test("usa la identidad dedicada solo en el proyecto de staging aprobado", () => {
  assert.equal(
    obtenerCuentaRuntimeOperationalActivation("micafe-pos-staging", false),
    "saas-op-activation-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("discovery local y Emulator no requieren identidad cloud", () => {
  assert.equal(obtenerCuentaRuntimeOperationalActivation(undefined), undefined);
  assert.equal(obtenerCuentaRuntimeOperationalActivation("micafe-pos-staging", true), undefined);
});

test("reconoce FUNCTIONS_EMULATOR explícitamente", () => {
  const previous = process.env.FUNCTIONS_EMULATOR;
  process.env.FUNCTIONS_EMULATOR = "true";
  try {
    assert.equal(obtenerCuentaRuntimeOperationalActivation("micafe-pos-staging"), undefined);
  } finally {
    if (previous === undefined) delete process.env.FUNCTIONS_EMULATOR;
    else process.env.FUNCTIONS_EMULATOR = previous;
  }
});

test("falla cerrado en producción y cualquier proyecto no revisado", () => {
  for (const projectId of ["micafe-pos", "micafe-pos-preview", "demo-micafe-pos-staging"]) {
    assert.throws(
      () => obtenerCuentaRuntimeOperationalActivation(projectId, false),
      /OPERATIONAL_ACTIVATION_RUNTIME_PROJECT_UNSUPPORTED/,
    );
  }
});
