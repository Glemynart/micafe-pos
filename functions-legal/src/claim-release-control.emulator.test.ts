import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { deleteApp, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { consultarPlazoReclamos, transicionarPlazoReclamos } from "../../functions/src/legal/claim-release-control";

const host = process.env.FIRESTORE_EMULATOR_HOST;
test("release de reclamos exige facultad, pausa y deja evidencia idempotente", { skip: !host }, async () => {
  assert.match(host ?? "", /^127\.0\.0\.1:\d+$/);
  const suffix = randomUUID();
  const app = initializeApp({ projectId: "demo-legal-acceptance" }, `claim-control-${suffix}`);
  const db = getFirestore(app);
  const control = db.collection("controles_release_privacidad").doc("plazo_reclamos");
  const uid = `release-${suffix}`;
  const operator = db.collection("saas_operadores").doc(uid);
  const actor = { uid, token: { saas: { operador: true, versionAutorizacion: 1 } } };
  const input = { commandId: `pause-${suffix}`, expectedRevision: 0, destino: "PAUSADO", evidenciaRef: "preflight_sintetico" };
  try {
    const previousProject = process.env.GCLOUD_PROJECT;
    const previousFallbackProject = process.env.GCP_PROJECT;
    process.env.GCLOUD_PROJECT = "micafe-pos";
    delete process.env.GCP_PROJECT;
    try {
      await assert.rejects(consultarPlazoReclamos(db, actor), error => error?.code === "failed-precondition" && /CONTROL_RELEASE_SOLO_STAGING/.test(error.message));
      await assert.rejects(transicionarPlazoReclamos(db, actor, input), error => error?.code === "failed-precondition" && /CONTROL_RELEASE_SOLO_STAGING/.test(error.message));
    } finally {
      if (previousProject === undefined) delete process.env.GCLOUD_PROJECT;
      else process.env.GCLOUD_PROJECT = previousProject;
      if (previousFallbackProject === undefined) delete process.env.GCP_PROJECT;
      else process.env.GCP_PROJECT = previousFallbackProject;
    }
    await operator.set({ uid, estado: "ACTIVO", versionAutorizacion: 1, facultades: ["PRIVACIDAD_RECLAMOS_TRAMITAR"] });
    await assert.rejects(transicionarPlazoReclamos(db, actor, input), /PLATFORM_ACCESS_DENIED/);
    await assert.rejects(consultarPlazoReclamos(db, actor), /PLATFORM_ACCESS_DENIED/);
    assert.equal((await control.get()).exists, false);
    await operator.update({ facultades: ["LEGAL_RELEASE_GOBERNAR"] });
    assert.deepEqual(await consultarPlazoReclamos(db, actor), { modo: "COMPLETO", revision: 0, controlConfigurado: false });
    await assert.rejects(transicionarPlazoReclamos(db, actor, { ...input, destino: "INICIAL" }), /CONTROL_TRANSICION_INVALIDA/);
    const [first, replay] = await Promise.all([transicionarPlazoReclamos(db, actor, input), transicionarPlazoReclamos(db, actor, input)]);
    assert.deepEqual([first.idempotente, replay.idempotente].sort(), [false, true]);
    assert.equal((await control.get()).get("modo"), "PAUSADO");
    assert.equal((await control.collection("transiciones").get()).size, 1);
    assert.deepEqual(await consultarPlazoReclamos(db, actor), { modo: "PAUSADO", revision: 1, controlConfigurado: true });
    await assert.rejects(transicionarPlazoReclamos(db, actor, { ...input, evidenciaRef: "otra" }), /CONTROL_COMANDO_DISTINTO/);
    await assert.rejects(transicionarPlazoReclamos(db, actor, { ...input, commandId: `stale-${suffix}`, destino: "INICIAL" }), /CONTROL_REVISION_CONFLICTO/);
    const active = await transicionarPlazoReclamos(db, actor, { commandId: `enable-${suffix}`, expectedRevision: 1, destino: "INICIAL", evidenciaRef: "release_sintetico" });
    assert.equal(active.revision, 2);
    await assert.rejects(transicionarPlazoReclamos(db, actor, { commandId: `unsafe-${suffix}`, expectedRevision: 2, destino: "COMPLETO", evidenciaRef: "rollback" }), /CONTROL_TRANSICION_INVALIDA/);
    await transicionarPlazoReclamos(db, actor, { commandId: `pause2-${suffix}`, expectedRevision: 2, destino: "PAUSADO", evidenciaRef: "rollback" });
    await transicionarPlazoReclamos(db, actor, { commandId: `rollback-${suffix}`, expectedRevision: 3, destino: "COMPLETO", evidenciaRef: "rollback" });
    const events = await control.collection("transiciones").get();
    assert.equal(events.size, 4);
    assert.ok(events.docs.every(doc => doc.get("actorUid") === uid && doc.get("facultad") === "LEGAL_RELEASE_GOBERNAR"));
    const lastEvent = control.collection("transiciones").doc(`rollback-${suffix}`);
    const fingerprint = (await lastEvent.get()).get("fingerprint");
    await lastEvent.update({ fingerprint: "alterada" });
    await assert.rejects(consultarPlazoReclamos(db, actor), /CONTROL_PLAZO_INVALIDO/);
    await assert.rejects(transicionarPlazoReclamos(db, actor, { commandId: `tampered-${suffix}`, expectedRevision: 4, destino: "PAUSADO", evidenciaRef: "fixture" }), /CONTROL_PLAZO_INVALIDO/);
    await lastEvent.update({ fingerprint });
    const savedControl = (await control.get()).data()!;
    await control.delete();
    await assert.rejects(transicionarPlazoReclamos(db, actor, { commandId: `missing-${suffix}`, expectedRevision: 0, destino: "PAUSADO", evidenciaRef: "fixture" }), /CONTROL_PLAZO_INVALIDO/);
    await control.set(savedControl);
    await operator.update({ estado: "REVOCADO", versionAutorizacion: 2 });
    await assert.rejects(transicionarPlazoReclamos(db, actor, { commandId: `denied-${suffix}`, expectedRevision: 4, destino: "PAUSADO", evidenciaRef: "revocado" }), /PLATFORM_ACCESS_DENIED/);
  } finally {
    await db.recursiveDelete(control);
    await operator.delete();
    await deleteApp(app);
  }
});
