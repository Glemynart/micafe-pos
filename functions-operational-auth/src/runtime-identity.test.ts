import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeOperationalAuth } from "./runtime-identity";

test("usa la cuenta runtime dedicada solo para el proyecto de staging revisado", () => {
  assert.equal(
    obtenerCuentaRuntimeOperationalAuth("micafe-pos-staging"),
    "saas-operational-auth-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("el discovery local sin proyecto y el Emulator no necesitan cuenta runtime real", () => {
  assert.equal(obtenerCuentaRuntimeOperationalAuth(undefined), undefined);
  assert.equal(obtenerCuentaRuntimeOperationalAuth("micafe-pos", true), undefined);
});

test("reconoce la variable explícita del Functions Emulator", () => {
  const previous = process.env.FUNCTIONS_EMULATOR;
  process.env.FUNCTIONS_EMULATOR = "true";
  try {
    assert.equal(obtenerCuentaRuntimeOperationalAuth("micafe-pos"), undefined);
  } finally {
    if (previous === undefined) delete process.env.FUNCTIONS_EMULATOR;
    else process.env.FUNCTIONS_EMULATOR = previous;
  }
});

test("bloquea producción, proyectos reales no revisados y proyectos con prefijo demo fuera del Emulator", () => {
  assert.throws(
    () => obtenerCuentaRuntimeOperationalAuth("micafe-pos"),
    /OPERATIONAL_AUTH_RUNTIME_PROJECT_UNSUPPORTED/,
  );
  assert.throws(
    () => obtenerCuentaRuntimeOperationalAuth("micafe-pos-preview"),
    /OPERATIONAL_AUTH_RUNTIME_PROJECT_UNSUPPORTED/,
  );
  assert.throws(
    () => obtenerCuentaRuntimeOperationalAuth("demo-micafe-pos-staging"),
    /OPERATIONAL_AUTH_RUNTIME_PROJECT_UNSUPPORTED/,
  );
});
