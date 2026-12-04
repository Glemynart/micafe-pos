import assert from "node:assert/strict";
import test from "node:test";
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { exigirModoDespliegue } from "../../functions/src/legal/claim-release-integrity";

test("el despliegue limita el modo aunque Firestore sea alterado o borrado", () => {
  const env = { DUSEMA_RECLAMOS_MODO_AUTORIZADO: "INICIAL", GCLOUD_PROJECT: "micafe-pos" };
  assert.doesNotThrow(() => exigirModoDespliegue("INICIAL", env));
  assert.throws(() => exigirModoDespliegue("COMPLETO", env), /CONTROL_DESPLIEGUE_NO_COINCIDE/);
  assert.throws(() => exigirModoDespliegue("PAUSADO", env), /RECLAMOS_TEMPORALMENTE_PAUSADOS/);
  assert.throws(() => exigirModoDespliegue("INICIAL", { ...env, DUSEMA_RECLAMOS_MODO_AUTORIZADO: "PAUSADO" }), /RECLAMOS_TEMPORALMENTE_PAUSADOS/);
  assert.throws(() => exigirModoDespliegue("COMPLETO", { GCLOUD_PROJECT: "micafe-pos" }), /CONTROL_DESPLIEGUE_INVALIDO/);
  assert.throws(() => exigirModoDespliegue("COMPLETO", { GCLOUD_PROJECT: "micafe-pos", DUSEMA_RECLAMOS_MODO_AUTORIZADO: "ANY" }), /CONTROL_DESPLIEGUE_INVALIDO/);
  assert.doesNotThrow(() => exigirModoDespliegue("COMPLETO", { GCLOUD_PROJECT: "demo-legal-transition", FIRESTORE_EMULATOR_HOST: "127.0.0.1:8085" }));
  assert.throws(() => exigirModoDespliegue("COMPLETO", { GCLOUD_PROJECT: "micafe-pos", FIRESTORE_EMULATOR_HOST: "127.0.0.1:8085" }), /CONTROL_DESPLIEGUE_INVALIDO/);
});

test("los despliegues de staging y producción declaran un modo válido explícitamente", () => {
  for (const project of ["micafe-pos-staging", "micafe-pos"]) {
    const file = resolve(__dirname, "..", `.env.${project}`);
    assert.match(readFileSync(file, "utf8"), /^DUSEMA_RECLAMOS_MODO_AUTORIZADO=(COMPLETO|INICIAL|PAUSADO)\s*$/);
  }
});
