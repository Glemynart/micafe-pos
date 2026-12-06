import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimePlatformContext } from "./runtime-identity";

test("usa la cuenta runtime dedicada del proyecto de staging", () => {
  assert.equal(
    obtenerCuentaRuntimePlatformContext("micafe-pos-staging"),
    "saas-platform-context-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("bloquea producción hasta que exista una autorización y matriz propias", () => {
  assert.throws(
    () => obtenerCuentaRuntimePlatformContext("micafe-pos"),
    /PLATFORM_CONTEXT_RUNTIME_PROJECT_UNSUPPORTED/,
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
