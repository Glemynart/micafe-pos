import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeDusemaPlatform } from "../../functions/src/platform/dusema-query-runtime-identity";

test("usa una cuenta runtime dedicada solo en staging", () => {
  assert.equal(
    obtenerCuentaRuntimeDusemaPlatform("micafe-pos-staging"),
    "saas-dusema-platform-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("emulador y discovery local no asignan identidad cloud", () => {
  assert.equal(obtenerCuentaRuntimeDusemaPlatform(undefined), undefined);
  assert.equal(obtenerCuentaRuntimeDusemaPlatform("demo-micafe-pos-staging"), undefined);
});

test("falla cerrado en producción y proyectos reales no revisados", () => {
  assert.throws(
    () => obtenerCuentaRuntimeDusemaPlatform("micafe-pos"),
    /DUSEMA_PLATFORM_RUNTIME_PROJECT_UNSUPPORTED/,
  );
  assert.throws(
    () => obtenerCuentaRuntimeDusemaPlatform("micafe-pos-preview"),
    /DUSEMA_PLATFORM_RUNTIME_PROJECT_UNSUPPORTED/,
  );
});
