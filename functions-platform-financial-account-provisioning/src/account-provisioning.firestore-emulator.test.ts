import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import test from "node:test";
import { deleteApp, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";

const EMULATOR_PROJECT_ID = "demo-e2-2-financial-account-idempotency";
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;
const hasLoopbackEmulator = typeof emulatorHost === "string" && /^127\.0\.0\.1:\d+$/.test(emulatorHost);

if (emulatorHost && !hasLoopbackEmulator) {
  throw new Error("Financial account provisioning Emulator tests require Firestore on 127.0.0.1.");
}
if (hasLoopbackEmulator && process.env.GCLOUD_PROJECT !== EMULATOR_PROJECT_ID) {
  throw new Error(`Financial account provisioning Emulator tests require GCLOUD_PROJECT=${EMULATOR_PROJECT_ID}.`);
}
if (hasLoopbackEmulator && process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  throw new Error("Financial account provisioning Emulator tests reject application credentials.");
}

test("Firestore Emulator: replay with the same envelope creates one account and one audit record", {
  timeout: 30_000,
  skip: !hasLoopbackEmulator,
}, async () => {
  const { crearIdentificadorInterno } = await import("../lib/functions/src/turnos/identificadores.js");
  const { provisionarCuentaOperativaTenant } = await import("../lib/functions/src/platform/account-provisioning.js");
  const app = initializeApp({ projectId: EMULATOR_PROJECT_ID }, `financial-account-idempotency-${randomUUID()}`);
  const db = getFirestore(app);
  const suffix = randomUUID().replaceAll("-", "");
  const empresaId = `empresa_${suffix}`;
  const uid = `operador_${suffix}`;
  const claveOperativa = `banco-${suffix.slice(0, 12)}`;
  const envelope = {
    commandId: `cmd-${suffix}`,
    idempotencyKey: `idem-${suffix}`,
    correlationId: `corr-${suffix}`,
    causationId: null,
    motivoCodigo: "EMULATOR_IDEMPOTENCY_TEST",
    empresaId,
    claveOperativa,
    nombre: "Banco Emulator",
    tipo: "banco" as const,
  };
  const token = { saas: { operador: true, versionAutorizacion: 1, facultades: ["LIFECYCLE_GOBERNAR"] } };
  let obligationId: string | undefined;

  try {
    await db.collection("empresas").doc(empresaId).set({ estado: "activa" });
    await db.collection("saas_operadores").doc(uid).set({
      uid,
      estado: "ACTIVO",
      facultades: ["LIFECYCLE_GOBERNAR"],
      versionAutorizacion: 1,
    });

    const first = await provisionarCuentaOperativaTenant(db, uid, token, envelope);
    obligationId = first.obligacionId;
    const second = await provisionarCuentaOperativaTenant(db, uid, token, envelope);

    assert.equal(first.idempotente, false);
    assert.equal(second.idempotente, true);
    assert.equal(second.cuentaId, first.cuentaId);
    assert.equal(second.obligacionId, first.obligacionId);

    const accountRef = db.collection("cuentas_bancarias").doc(crearIdentificadorInterno(empresaId, `cuenta:${claveOperativa}`));
    const [accounts, auditObligations, auditEvidence, account, idempotency, command, obligation] = await Promise.all([
      db.collection("cuentas_bancarias").where("empresaId", "==", empresaId).where("claveOperativa", "==", claveOperativa).get(),
      db.collection("saas_auditoria_obligaciones").where("evidencia.agregado.id", "==", first.cuentaId).get(),
      db.collection("saas_auditoria").where("agregado.id", "==", first.cuentaId).get(),
      accountRef.get(),
      db.collection("saas_comandos").doc(`account_provisioning_idem_${envelope.idempotencyKey}`).get(),
      db.collection("saas_comandos").doc(`account_provisioning_cmd_${envelope.commandId}`).get(),
      db.collection("saas_auditoria_obligaciones").doc(obligationId).get(),
    ]);
    assert.equal(accounts.size, 1);
    assert.equal(auditObligations.size, 1);
    assert.equal(auditEvidence.size, 1);
    assert.equal(account.exists, true);
    assert.equal(idempotency.exists, true);
    assert.equal(command.exists, true);
    assert.equal(obligation.exists, true);
    assert.equal(obligation.data()?.estado, "EMITIDA");

    const evidence = await db.collection("saas_auditoria").doc(obligation.data()!.evidenciaId).get();
    assert.equal(evidence.exists, true);
    assert.equal(evidence.data()?.tipo, "CUENTA_OPERATIVA_PROVISIONADA");
  } finally {
    if (obligationId) {
      const obligationRef = db.collection("saas_auditoria_obligaciones").doc(obligationId);
      const obligation = await obligationRef.get();
      const evidenceId = obligation.data()?.evidenciaId;
      if (evidenceId) await db.collection("saas_auditoria").doc(evidenceId).delete();
      await obligationRef.delete();
    }
    const accountId = crearIdentificadorInterno(empresaId, `cuenta:${claveOperativa}`);
    await Promise.all([
      db.collection("empresas").doc(empresaId).delete(),
      db.collection("saas_operadores").doc(uid).delete(),
      db.collection("cuentas_bancarias").doc(accountId).delete(),
      db.collection("saas_comandos").doc(`account_provisioning_idem_${envelope.idempotencyKey}`).delete(),
      db.collection("saas_comandos").doc(`account_provisioning_cmd_${envelope.commandId}`).delete(),
    ]);
    await deleteApp(app);
  }
});
