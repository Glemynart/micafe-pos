import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimePlatformResources } from "./runtime-identity";

test("usa la cuenta runtime dedicada del proyecto de staging", () => {
  assert.equal(
    obtenerCuentaRuntimePlatformResources("micafe-pos-staging"),
    "saas-platform-res-runtime@micafe-pos-staging.iam.gserviceaccount.com",
  );
});

test("emuladores y discovery local no necesitan cuenta runtime real", () => {
  assert.equal(obtenerCuentaRuntimePlatformResources(undefined), undefined);
  assert.equal(obtenerCuentaRuntimePlatformResources("demo-micafe-pos-staging"), undefined);
});

test("bloquea despliegues a producción y proyectos no revisados", () => {
  assert.throws(
    () => obtenerCuentaRuntimePlatformResources("micafe-pos"),
    /PLATFORM_RESOURCES_RUNTIME_PROJECT_UNSUPPORTED/,
  );
  assert.throws(
    () => obtenerCuentaRuntimePlatformResources("micafe-pos-preview"),
    /PLATFORM_RESOURCES_RUNTIME_PROJECT_UNSUPPORTED/,
  );
});
