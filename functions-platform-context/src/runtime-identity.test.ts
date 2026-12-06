import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimePlatformContext } from "./runtime-identity";

test("usa la cuenta runtime dedicada del proyecto de staging", () => {
  assert.equal(
    obtenerCuentaRuntimePlatformContext("micafe-pos-staging"),
    "saas-platform-context-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("usa la cuenta runtime dedicada del proyecto de producción", () => {
  assert.equal(
    obtenerCuentaRuntimePlatformContext("micafe-pos"),
    "saas-platform-context-runtime@micafe-pos.iam.gserviceaccount.com",
  );
});

test("emuladores y discovery local no necesitan cuenta runtime real", () => {
  assert.equal(obtenerCuentaRuntimePlatformContext(undefined), undefined);
  assert.equal(obtenerCuentaRuntimePlatformContext("demo-micafe-pos-staging"), undefined);
});

test("bloquea el despliegue accidental a proyectos no revisados", () => {
  assert.throws(
    () => obtenerCuentaRuntimePlatformContext("micafe-pos-preview"),
    /PLATFORM_CONTEXT_RUNTIME_PROJECT_UNSUPPORTED/,
  );
});
