import assert from "node:assert/strict";
import { createHash, randomBytes, randomUUID } from "node:crypto";
import { initializeApp as initializeAdminApp, deleteApp as deleteAdminApp } from "firebase-admin/app";
import { getAuth as getAdminAuth } from "firebase-admin/auth";
import { getFirestore, Timestamp } from "firebase-admin/firestore";
import { initializeApp as initializeClientApp, deleteApp as deleteClientApp } from "firebase/app";
import { connectAuthEmulator, getAuth as getClientAuth, signInWithEmailAndPassword } from "firebase/auth";
import { connectFunctionsEmulator, getFunctions, httpsCallable } from "firebase/functions";

// Exactly two fixed targets: explicit staging or local emulators; never production.
if (process.argv.length !== 3 || !["--staging-synthetic", "--emulator-synthetic"].includes(process.argv[2])) throw new Error("Objetivo sintético requerido");
const emulator = process.argv[2] === "--emulator-synthetic";
if (emulator && (process.env.FIRESTORE_EMULATOR_HOST !== "127.0.0.1:8085" || process.env.FIREBASE_AUTH_EMULATOR_HOST !== "127.0.0.1:9099")) throw new Error("Emuladores requeridos");
if (!emulator && (process.env.FIRESTORE_EMULATOR_HOST || process.env.FIREBASE_AUTH_EMULATOR_HOST || process.env.FUNCTIONS_EMULATOR_HOST)) throw new Error("Entorno mezclado con emuladores");
const projectId = emulator ? "demo-legal-transition" : "micafe-pos-staging";
const config = emulator ? { projectId, apiKey: "emulator-key" } : JSON.parse(process.env.STAGING_FIREBASE_CONFIG_JSON ?? "null");
if (!config || config.projectId !== projectId || typeof config.apiKey !== "string") throw new Error("Configuración inválida");
const runId = `claim-smoke-${randomUUID()}`;
const compact = randomBytes(12).toString("hex");
const uid = `smoke-claim-${compact}`;
const email = `${uid}@example.invalid`;
const password = `Aa1!${randomBytes(24).toString("hex")}`;
const tenant = `smoke-claim-tenant-${compact}`;
const customer = `smoke-claim-customer-${compact}`;
const admin = initializeAdminApp({ projectId }, runId);
const db = getFirestore(admin);
const adminAuth = getAdminAuth(admin);
const client = initializeClientApp(config, runId);
const clientAuth = getClientAuth(client);
const functions = getFunctions(client, "us-central1");
if (emulator) {
  connectAuthEmulator(clientAuth, "http://127.0.0.1:9099", { disableWarnings: true });
  connectFunctionsEmulator(functions, "127.0.0.1", 5001);
}
const claim = httpsCallable(functions, "tramitarReclamoPrivacidadSaas");
const intake = httpsCallable(functions, "tramitarEntradaPublicaPrivacidadSaas");
const control = db.collection("controles_release_privacidad").doc("plazo_reclamos");
const operator = db.collection("saas_operadores").doc(uid);
const company = db.collection("empresas").doc(tenant);
const clientDoc = db.collection("clientes").doc(customer);
const entries = [];
const cases = new Set();
const today = new Intl.DateTimeFormat("en-CA", { timeZone: "America/Bogota", year: "numeric", month: "2-digit", day: "2-digit" }).format(new Date());
const original = await control.get();
const originalData = original.data();
if (original.exists && originalData?.modo !== "COMPLETO") throw new Error("El control ya está activo; no se modifica");
let ownsControl = false;
let userCreated = false;
let operatorCreated = false;
let companyCreated = false;
let customerCreated = false;
let completed = false;

async function setMode(mode) {
  await db.runTransaction(async tx => {
    const snap = await tx.get(control);
    if (ownsControl ? snap.data()?.smokeRunId !== runId : (snap.exists !== original.exists || (snap.exists && !snap.updateTime.isEqual(original.updateTime)))) {
      throw new Error("Control modificado por otro actor; se detiene la prueba");
    }
    tx.set(control, { modo: mode, smokeRunId: runId });
  });
  ownsControl = true;
}

async function entry(suffix) {
  const ref = db.collection("privacidad_entradas_publicas").doc(`${uid}-${suffix}`);
  const folio = `DPS-${randomBytes(24).toString("hex").toUpperCase()}`;
  await ref.create({ folio, tipo: "RECLAMO", estado: "RECIBIDA_PENDIENTE_VERIFICACION", receivedDate: today, receivedAt: Timestamp.now() });
  entries.push(ref);
  return folio;
}

async function receive(suffix) {
  const consecutivo = `${uid}-${suffix}`;
  const result = (await claim({ accion: "RECIBIR", empresaId: tenant, consecutivo, recibido: today })).data;
  cases.add(result.casoId);
  return result.casoId;
}

async function promote(folio, suffix) {
  const consecutivo = `${uid}-${suffix}`;
  const caseId = createHash("sha256").update(JSON.stringify([tenant, consecutivo])).digest("hex");
  cases.add(caseId);
  return (await intake({ accion: "PROMOVER", folio, commandId: `${uid}-${suffix}`, destino: "RECLAMO", empresaId: tenant,
    consecutivo, clienteId: customer, completo: today, motivo: "Prueba sintética de transición", identidadRef: "sintetico",
    instruccionRef: "sintetico", trasladoRef: "sintetico", verificacionConfirmada: true })).data;
}

try {
  await adminAuth.createUser({ uid, email, password, displayName: "Operador sintético de transición" });
  userCreated = true;
  const faculties = ["PRIVACIDAD_RECLAMOS_TRAMITAR", "PRIVACIDAD_ENTRADAS_PUBLICAS_TRAMITAR"];
  await adminAuth.setCustomUserClaims(uid, { saas: { operador: true, versionAutorizacion: 1, facultades: faculties } });
  await operator.create({ uid, estado: "ACTIVO", versionAutorizacion: 1, facultades: faculties });
  operatorCreated = true;
  await company.create({ empresaId: tenant, estado: "activa" });
  companyCreated = true;
  await clientDoc.create({ empresaId: tenant, creadoEn: Timestamp.now(), reclamosPrivacidadAbiertos: 0 });
  customerCreated = true;
  await signInWithEmailAndPassword(clientAuth, email, password);
  await setMode("COMPLETO");
  const oldCase = await receive("before");
  assert.equal((await db.collection("privacidad_reclamos").doc(oldCase).get()).get("plazoRespuestaVersion"), "RECIBO_COMPLETO_V1");
  const pendingFolio = await entry("pending");
  await setMode("PAUSADO");
  await assert.rejects(receive("blocked"), error => error?.code === "functions/unavailable");
  await assert.rejects(promote(pendingFolio, "blocked-promotion"), error => error?.code === "functions/unavailable");
  assert.equal((await claim({ accion: "CONSULTAR", casoId: oldCase })).data.estado, "RECIBIDO");
  await setMode("INICIAL");
  const newCase = await receive("initial");
  const promoted = await promote(pendingFolio, "initial-promotion");
  assert.equal((await db.collection("privacidad_reclamos").doc(newCase).get()).get("plazoRespuestaVersion"), "RECIBO_INICIAL_V2");
  assert.equal((await db.collection("privacidad_reclamos").doc(promoted.caseId).get()).get("plazoRespuestaVersion"), "RECIBO_INICIAL_V2");
  await setMode("COMPLETO");
  const rollbackCase = await receive("rollback");
  const rollbackFolio = await entry("rollback");
  const rollbackPromotion = await promote(rollbackFolio, "rollback-promotion");
  assert.equal((await db.collection("privacidad_reclamos").doc(rollbackCase).get()).get("plazoRespuestaVersion"), "RECIBO_COMPLETO_V1");
  assert.equal((await db.collection("privacidad_reclamos").doc(rollbackPromotion.caseId).get()).get("plazoRespuestaVersion"), "RECIBO_COMPLETO_V1");
  assert.equal((await claim({ accion: "CONSULTAR", casoId: newCase })).data.estado, "RECIBIDO");
  completed = true;
} finally {
  try {
    if (ownsControl) await db.runTransaction(async tx => {
      const snap = await tx.get(control);
      if (snap.data()?.smokeRunId !== runId) throw new Error("Control cambió externamente; restauración omitida");
      if (original.exists) tx.set(control, originalData); else tx.delete(control);
    });
  } finally {
    for (const caseId of cases) await db.recursiveDelete(db.collection("privacidad_reclamos").doc(caseId));
    for (const ref of entries) await db.recursiveDelete(ref);
    if (customerCreated) await db.recursiveDelete(clientDoc);
    await Promise.all([operatorCreated ? operator.delete() : Promise.resolve(), companyCreated ? company.delete() : Promise.resolve(), userCreated ? adminAuth.deleteUser(uid) : Promise.resolve()]);
    const remaining = await db.getAll(operator, company, clientDoc, ...entries, ...Array.from(cases, id => db.collection("privacidad_reclamos").doc(id)));
    assert.ok(remaining.every(snapshot => !snapshot.exists), "Los fixtures sintéticos no se eliminaron por completo");
    if (userCreated) await assert.rejects(adminAuth.getUser(uid), error => error?.code === "auth/user-not-found");
    const restored = await control.get();
    assert.equal(restored.exists, original.exists, "No se restauró la existencia original del control");
    if (original.exists) assert.deepEqual(restored.data(), originalData, "No se restauró el control original");
    await Promise.all([deleteClientApp(client), deleteAdminApp(admin)]);
  }
}
if (completed) console.log(JSON.stringify({ projectId, runId, result: "PASS", cleanup: "PASS", scenarios: ["pause-both", "read-during-pause", "initial-both", "rollback-both", "read-v2-after-rollback"] }));
