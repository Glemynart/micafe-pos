import assert from "node:assert/strict";
import { spawn } from "node:child_process";
import { once } from "node:events";
import { createServer } from "node:http";
import { after, test } from "node:test";
import { resolve } from "node:path";

async function freePort() {
  const server = createServer();
  server.listen(0, "127.0.0.1");
  await once(server, "listening");
  const address = server.address();
  server.close();
  if (!address || typeof address === "string") throw new Error("PORT");
  return address.port;
}

test("saas-legal descubre únicamente sus endpoints y secreto declarados", async () => {
  const port = await freePort();
  const bin = resolve(import.meta.dirname, "../node_modules/firebase-functions/lib/bin/firebase-functions.js");
  const child = spawn(process.execPath, [bin], { cwd: resolve(import.meta.dirname, ".."), env: { ...process.env, GCLOUD_PROJECT: "micafe-pos-staging", FUNCTIONS_CONTROL_API: "true", PORT: String(port) } });
  after(() => child.kill());
  let payload: any;
  for (let attempt = 0; attempt < 50; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/__/functions.yaml`);
      if (response.ok) { payload = JSON.parse(await response.text()); break; }
    } catch { /* el discovery server puede tardar en abrir el puerto */ }
    await new Promise((done) => setTimeout(done, 100));
  }
  assert.ok(payload);
  assert.deepEqual(Object.keys(payload.endpoints).sort(), [
    "aceptarDocumentosLegalesTenant",
    "administrarContactoExportacionSaas",
    "consultarDeclaracionAnexoTenant",
    "consultarEstadoLegalTenant",
    "consultarExigibilidadLegalTenant",
    "consultarExigibilidadLegalTenantSaas",
    "consultarPlazoReclamosSaas",
    "declararAnexoTenantSaas",
    "gestionarEntradaPublicaPrivacidad",
    "listarDeclaracionesAnexoTenantSaas",
    "revocarVerificacionAnexoTenantSaas",
    "tramitarConsultaPrivacidadSaas",
    "tramitarEntradaPublicaPrivacidadSaas",
    "tramitarReclamoPrivacidadSaas",
    "transicionarExigibilidadLegalTenantSaas",
    "transicionarPlazoReclamosSaas",
    "verificarAnexoTenantSaas",
    "verificarContactoExportacionTenant",
  ]);
  for (const endpoint of Object.values(payload.endpoints) as Array<{ serviceAccountEmail?: string }>) {
    assert.equal(endpoint.serviceAccountEmail, "saas-legal-runtime@micafe-pos-staging.iam.gserviceaccount.com");
  }
  assert.deepEqual(payload.endpoints.consultarEstadoLegalTenant.region, ["us-central1"]);
  assert.deepEqual(payload.endpoints.aceptarDocumentosLegalesTenant.region, ["us-central1"]);
  assert.deepEqual(payload.endpoints.administrarContactoExportacionSaas.region, ["us-central1"]);
  assert.deepEqual(payload.endpoints.verificarContactoExportacionTenant.region, ["us-central1"]);
  assert.deepEqual(payload.endpoints.consultarExigibilidadLegalTenantSaas.region, ["us-central1"]);
  assert.deepEqual(payload.endpoints.transicionarExigibilidadLegalTenantSaas.region, ["us-central1"]);
  for (const endpoint of ["consultarDeclaracionAnexoTenant", "declararAnexoTenantSaas", "listarDeclaracionesAnexoTenantSaas", "verificarAnexoTenantSaas", "revocarVerificacionAnexoTenantSaas"]) {
    assert.deepEqual(payload.endpoints[endpoint].region, ["us-central1"]);
  }
  assert.deepEqual(payload.params ?? [], [{ name: "PUBLIC_PRIVACY_INTAKE_HMAC_SECRET", type: "secret" }]);
});
