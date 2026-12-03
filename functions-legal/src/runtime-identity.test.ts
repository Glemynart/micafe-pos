import assert from "node:assert/strict";
import test from "node:test";
import { obtenerCuentaRuntimeLegal } from "./runtime-identity";

test("usa cuentas dedicadas por entorno y conserva default fuera de los proyectos conocidos", () => {
  assert.equal(obtenerCuentaRuntimeLegal("micafe-pos-staging"), "saas-legal-runtime@micafe-pos-staging.iam.gserviceaccount.com");
  assert.equal(obtenerCuentaRuntimeLegal("micafe-pos"), "saas-legal-runtime@micafe-pos.iam.gserviceaccount.com");
  assert.equal(obtenerCuentaRuntimeLegal("micafe-pos-other"), "default");
  assert.equal(obtenerCuentaRuntimeLegal(undefined), "default");
});
