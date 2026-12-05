import assert from "node:assert/strict";
import test from "node:test";
import { controlPlazosOperableEnEntorno } from "@/lib/platform/claim-deadline-release-environment";
import { obtenerNavegacionVisible, navegacionPlataforma } from "./platform-navigation";

test("ofrece la ruta de ofertas en cualquier entorno al operador comercial autorizado", () => {
  const items = obtenerNavegacionVisible((facultad) => facultad === "COMERCIAL_GOBERNAR");
  const ofertas = items.find((item) => item.href === "/backoffice/ofertas");

  assert.equal(ofertas?.label, "Ofertas comerciales");
});

test("oculta ofertas comerciales cuando el operador carece de COMERCIAL_GOBERNAR", () => {
  const items = obtenerNavegacionVisible(() => false);

  assert.equal(items.some((item) => item.href === "/backoffice/ofertas"), false);
});

test("la navegación no condiciona ofertas al proyecto de Firebase", () => {
  const ofertas = navegacionPlataforma.find((item) => item.href === "/backoffice/ofertas");

  assert.equal(ofertas?.facultad, "COMERCIAL_GOBERNAR");
  assert.equal("stagingOnly" in (ofertas ?? {}), false);
});

test("solo muestra contactos de exportación al operador con facultad dedicada", () => {
  const authorized = obtenerNavegacionVisible(facultad => facultad === "EXPORTACION_CONTACTO_GOBERNAR");
  const denied = obtenerNavegacionVisible(() => false);
  assert.equal(authorized.some(item => item.href === "/backoffice/contactos-exportacion"), true);
  assert.equal(denied.some(item => item.href === "/backoffice/contactos-exportacion"), false);
});

test("solo muestra el control legal por tenant al operador con facultad dedicada", () => {
  const authorized = obtenerNavegacionVisible(facultad => facultad === "LEGAL_RELEASE_GOBERNAR");
  const denied = obtenerNavegacionVisible(() => false);
  assert.equal(authorized.some(item => item.href === "/backoffice/exigibilidad-legal"), true);
  assert.equal(denied.some(item => item.href === "/backoffice/exigibilidad-legal"), false);
});

test("solo muestra el modo global de reclamos al operador con facultad legal", () => {
  const authorized = obtenerNavegacionVisible(facultad => facultad === "LEGAL_RELEASE_GOBERNAR", "micafe-pos-staging");
  const denied = obtenerNavegacionVisible(() => false, "micafe-pos-staging");
  assert.equal(authorized.some(item => item.href === "/backoffice/plazos-reclamos"), true);
  assert.equal(denied.some(item => item.href === "/backoffice/plazos-reclamos"), false);
});

test("oculta el modo global de reclamos fuera de staging y Emulator local", () => {
  const authorized = (facultad: string) => facultad === "LEGAL_RELEASE_GOBERNAR";
  assert.equal(obtenerNavegacionVisible(authorized, "micafe-pos").some(item => item.href === "/backoffice/plazos-reclamos"), false);
  assert.equal(obtenerNavegacionVisible(authorized, "demo-legal", false).some(item => item.href === "/backoffice/plazos-reclamos"), false);
  assert.equal(obtenerNavegacionVisible(authorized, "demo-legal", true).some(item => item.href === "/backoffice/plazos-reclamos"), true);
});

test("la misma política de entorno protege la ruta y la navegación", () => {
  assert.equal(controlPlazosOperableEnEntorno("micafe-pos-staging", false), true);
  assert.equal(controlPlazosOperableEnEntorno("micafe-pos", true), false);
  assert.equal(controlPlazosOperableEnEntorno("demo-legal", true), true);
  assert.equal(controlPlazosOperableEnEntorno("demo-legal", false), false);
});

test("solo muestra verificación de anexos al operador con facultad específica", () => {
  const authorized = obtenerNavegacionVisible(facultad => facultad === "LEGAL_TENANT_ANNEX_VERIFY");
  const denied = obtenerNavegacionVisible(() => false);
  assert.equal(authorized.some(item => item.href === "/backoffice/anexos-tenant"), true);
  assert.equal(denied.some(item => item.href === "/backoffice/anexos-tenant"), false);
});
