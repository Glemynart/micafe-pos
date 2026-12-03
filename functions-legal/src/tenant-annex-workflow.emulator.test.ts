import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import { resolve } from "node:path";
import test from "node:test";
import {
  consultarDeclaracionAnexoTenant,
  declararAnexoTenant,
  listarDeclaracionesAnexoPendientes,
  revocarVerificacionAnexoTenant,
  TENANT_ANNEX_COMMANDS_COLLECTION,
  TENANT_ANNEX_DECLARATIONS_COLLECTION,
  verificarAnexoTenant,
} from "../../functions/src/legal/tenant-annex-workflow";
import { crearSnapshotAnexoTenant, EXPORT_CONTACT_AUTHORITY_COLLECTION, TENANT_ANNEX_COLLECTION } from "../../functions/src/legal/tenant-annex";
import { EXPORT_CONTACT_DESIGNATION_COLLECTION } from "../../functions/src/legal/contact-designation";

const firestoreHost = process.env.FIRESTORE_EMULATOR_HOST;
const projectId = "demo-legal-acceptance";
// The workflow imports firebase-admin from functions/node_modules. Reuse that
// same SDK instance for its Firestore client so FieldValue transforms are
// serialized by the matching Firestore package during this cross-codebase test.
const functionsRequire = createRequire(resolve(import.meta.dirname, "../../functions/package.json"));
const { getApps, initializeApp } = functionsRequire("firebase-admin/app") as typeof import("firebase-admin/app");
const { getFirestore } = functionsRequire("firebase-admin/firestore") as typeof import("firebase-admin/firestore");
const app = getApps().find(candidate => candidate.name === "[DEFAULT]") ?? initializeApp({ projectId });
const db = getFirestore(app);

function tenantRequest(uid: string, empresaId: string, data: unknown) {
  return { auth: { uid, token: { auth_time: Math.floor(Date.now() / 1000), empresaId, rol: "admin" } }, data };
}

function declaration(requestId: string) {
  return {
    requestId, expectedRevision: 0,
    nombreComercial: "Comercio Sintético QA", tipoPersona: "NATURAL",
    referenciaDesignacion: "REF-DESIGNACION-QA", designadoEn: "2026-11-28T15:00:00.000Z",
    referenciaInstrucciones: "REF-INSTRUCCIONES-QA",
    titulares: ["CLIENTES", "PROVEEDORES"],
    categoriasDatos: ["IDENTIFICACION_Y_CONTACTO", "CREDITO_Y_COBROS"],
    finalidades: ["OPERAR_EL_POS", "GESTIONAR_CUENTAS_POR_COBRAR"],
    instruccionSalida: "DEVOLVER_Y_SOLICITAR_SUPRESION", confirmoInstrucciones: true,
  };
}

function verification(input: { requestId: string; empresaId: string; expectedRevision: number }) {
  return {
    ...input,
    referenciaIdentidad: "REF-IDENTIDAD-QA", fuenteIdentidad: "RUT",
    nombreComercialVerificado: "Comercio Sintético QA", tipoPersonaVerificada: "NATURAL",
    referenciaRepresentacion: "REF-DESIGNACION-QA", fuenteRepresentacion: "RUT",
    fechaRepresentacionVerificada: "2026-11-28T15:00:00.000Z",
    subencargados: [{
      id: "google-firebase", producto: "Firebase", finalidad: "Almacenamiento y ejecución", paisIso2: "US",
      instrumentoRef: "REF-INSTRUMENTO-QA",
    }],
    versionRegistroSubencargados: 1,
    conservacion: { version: 1, sha256: "a".repeat(64), respaldoRef: "REF-RESPALDO-QA" },
    seguridad: { version: 1, sha256: "b".repeat(64), controlesRef: "REF-SEGURIDAD-QA" },
    confirmaciones: { identidad: true, representacion: true, instrucciones: true, subencargados: true, conservacion: true, seguridad: true },
  };
}

async function makeTenant(uid: string, empresaId: string) {
  await db.collection("empresas").doc(empresaId).set({ empresaId, estado: "trial", nombre: "Comercio Sintético QA" });
  await db.collection("membresias").doc(`${empresaId}_${uid}`).set({
    empresaId, uid, rol: "admin", estado: "activa", activo: true, permisos: [],
  });
}

async function cleanupTenant(empresaId: string, uids: string[], auditActorUids: string[] = uids) {
  const root = db.collection(TENANT_ANNEX_COLLECTION).doc(empresaId);
  const declarationRoot = db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(empresaId);
  const [annexVersions, declarationVersions, commands, obligations, audit] = await Promise.all([
    root.collection("versions").get(), declarationRoot.collection("versions").get(),
    db.collection(TENANT_ANNEX_COMMANDS_COLLECTION).where("empresaId", "==", empresaId).get(),
    db.collection("saas_auditoria_obligaciones").get(), db.collection("saas_auditoria").get(),
  ]);
  const batch = db.batch();
  for (const doc of [...annexVersions.docs, ...declarationVersions.docs, ...commands.docs]) batch.delete(doc.ref);
  const actors = new Set(auditActorUids);
  for (const doc of obligations.docs) {
    const evidence = doc.data().evidencia;
    if (evidence?.empresaObjetivoId === empresaId || actors.has(evidence?.actor?.uid)) batch.delete(doc.ref);
  }
  for (const doc of audit.docs) {
    const evidence = doc.data();
    if (evidence.empresaObjetivoId === empresaId || actors.has(evidence.actor?.uid)) batch.delete(doc.ref);
  }
  for (const collection of [
    db.collection("empresas").doc(empresaId).collection("aceptacionesLegales"),
  ]) for (const doc of (await collection.get()).docs) batch.delete(doc.ref);
  batch.delete(root); batch.delete(declarationRoot);
  batch.delete(db.collection("saas_export_contact_authorities").doc(empresaId));
  batch.delete(db.collection(EXPORT_CONTACT_DESIGNATION_COLLECTION).doc(empresaId));
  batch.delete(db.collection("saas_legal_release_controls").doc(empresaId));
  batch.delete(db.collection("empresas").doc(empresaId));
  batch.delete(db.collection("membresias").doc(`${empresaId}_${uids[0]}`));
  batch.delete(db.collection("saas_operadores").doc(uids[1]));
  await batch.commit();
}

test("Emulator ADR-SAAS-116: declaración, verificación separada, revisión, revocación e invalidación del release", { skip: !firestoreHost }, async () => {
  assert.match(firestoreHost ?? "", /^(127\.0\.0\.1|localhost):\d+$/);
  assert.equal(Boolean(process.env.GOOGLE_APPLICATION_CREDENTIALS), false);
  const suffix = randomUUID();
  const tenantUid = `tenant-admin-${suffix}`;
  const otherTenantUid = `other-admin-${suffix}`;
  const verifierUid = `legal-verifier-${suffix}`;
  const empresaId = `tenant-${suffix}`;
  const otherEmpresaId = `other-tenant-${suffix}`;
  const commandIds: string[] = [];
  const unauthorizedUid = `legal-readonly-${suffix}`;
  const dependencies = {
    db,
    projectId,
    now: () => new Date("2026-11-28T16:00:00.000Z"),
    getUser: async () => ({ tokensValidAfterTime: "2020-01-01T00:00:00.000Z" }),
    serverTimestamp: () => new Date("2026-11-28T16:00:00.000Z"),
    readCurrentContract: async () => ({ snapshot: { capacidades: ["BODEGA"] } }),
  };
  try {
    await makeTenant(tenantUid, empresaId);
    await makeTenant(otherTenantUid, otherEmpresaId);
    const verifier = db.collection("saas_operadores").doc(verifierUid);
    await verifier.set({ uid: verifierUid, estado: "ACTIVO", versionAutorizacion: 1, facultades: ["LEGAL_TENANT_ANNEX_VERIFY"] });
    const platformToken = { saas: { operador: true, versionAutorizacion: 1 } };
    const control = db.collection("saas_legal_release_controls").doc(empresaId);
    const acceptance = db.collection("empresas").doc(empresaId).collection("aceptacionesLegales").doc("receipt-synthetic");
    await control.set({ schemaVersion: 1, empresaId, estado: "EXIGIBLE", revision: 4, aceptacion: { id: "acceptance-synthetic" } });
    await acceptance.set({ empresaId, uid: tenantUid, synthetic: true });

    const badInput = { ...declaration(randomUUID()), referenciaDesignacion: "1234567890" };
    await assert.rejects(declararAnexoTenant(tenantRequest(tenantUid, empresaId, badInput), dependencies), /LEGAL_ANNEX_DECLARATION_INVALID/);
    for (const reference of [
      "https://example.invalid/rut",
      "admin@example.invalid",
      "eyJhbGciOiJIUzI1NiJ9",
      "REF-RUT-900.123.456-7",
      "REF-CC-9.876.543.210",
      "REF-TELEFONO-000-000-0000",
    ]) {
      await assert.rejects(declararAnexoTenant(tenantRequest(tenantUid, empresaId, {
        ...declaration(randomUUID()), referenciaDesignacion: reference,
      }), dependencies), /LEGAL_ANNEX_DECLARATION_INVALID/);
    }
    await assert.rejects(declararAnexoTenant(tenantRequest(tenantUid, empresaId, {
      ...declaration(randomUUID()), finalidades: [], confirmoInstrucciones: false, adjuntos: ["rut.pdf"],
    }), dependencies), /LEGAL_ANNEX_DECLARATION_INVALID/);
    await assert.rejects(declararAnexoTenant(tenantRequest(tenantUid, otherEmpresaId, declaration(randomUUID())), dependencies), /Credenciales operativas inválidas\.|Acceso denegado\./);
    assert.equal((await db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(empresaId).get()).exists, false);
    assert.equal((await db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(otherEmpresaId).get()).exists, false);

    const submit = declaration(randomUUID()); commandIds.push(submit.requestId);
    const declared = await declararAnexoTenant(tenantRequest(tenantUid, empresaId, submit), dependencies);
    assert.equal(declared.estado, "PENDIENTE_VERIFICACION");
    assert.equal(declared.revision, 1);
    assert.equal((await control.get()).data()?.revision, 5);
    assert.equal((await control.get()).data()?.aceptacion, null);
    assert.equal((await acceptance.get()).exists, true, "el recibo previo se conserva");
    assert.equal((await db.collection(TENANT_ANNEX_COLLECTION).doc(empresaId).get()).data()?.estado, "PENDIENTE_VERIFICACION");
    const replay = await declararAnexoTenant(tenantRequest(tenantUid, empresaId, submit), dependencies);
    assert.equal(replay.idempotente, true);
    assert.equal((await db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(empresaId).collection("versions").get()).size, 1);
    const otherTenantView = await consultarDeclaracionAnexoTenant(tenantRequest(otherTenantUid, otherEmpresaId, {}), dependencies);
    assert.equal(otherTenantView.estado, "NO_DECLARADA");
    assert.notEqual(otherTenantView.empresaId, empresaId);
    await db.collection("membresias").doc(`${otherEmpresaId}_${otherTenantUid}`).update({ estado: "suspendida", activo: false });
    await assert.rejects(consultarDeclaracionAnexoTenant(tenantRequest(otherTenantUid, otherEmpresaId, {}), dependencies), /Credenciales operativas inválidas\.|Acceso denegado\./);

    await db.collection("saas_operadores").doc(unauthorizedUid).set({ uid: unauthorizedUid, estado: "ACTIVO", versionAutorizacion: 1, facultades: ["PLATAFORMA_CONSULTAR"] });
    await assert.rejects(listarDeclaracionesAnexoPendientes(db, unauthorizedUid, platformToken), /PLATFORM_ACCESS_DENIED/);
    await assert.rejects(verificarAnexoTenant(db, unauthorizedUid, platformToken, verification({ requestId: randomUUID(), empresaId, expectedRevision: 1 }), dependencies), /PLATFORM_ACCESS_DENIED/);

    await db.collection("saas_operadores").doc(tenantUid).set({ uid: tenantUid, estado: "ACTIVO", versionAutorizacion: 1, facultades: ["LEGAL_TENANT_ANNEX_VERIFY"] });
    await assert.rejects(verificarAnexoTenant(db, tenantUid, platformToken, verification({ requestId: randomUUID(), empresaId, expectedRevision: 1 }), dependencies), /LEGAL_ANNEX_NOT_VERIFIABLE/);
    await db.collection("saas_operadores").doc(tenantUid).delete();

    const authorityRef = db.collection(EXPORT_CONTACT_AUTHORITY_COLLECTION).doc(empresaId);
    const designationRef = db.collection(EXPORT_CONTACT_DESIGNATION_COLLECTION).doc(empresaId);
    const designatedAt = "2026-11-28T15:00:00.000Z";
    await authorityRef.set({
      schemaVersion: 1, projectId, empresaId, revision: 1, estado: "ACTIVO",
      contacto: {
        id: "contact-synthetic", version: 1, designacionVersion: 1, canal: "EMAIL_VERIFICADO",
        designacionRef: "REF-DESIGNACION-QA", pruebaCanalRef: "REF-CANAL-QA", designadoEn: designatedAt,
        verificadoEn: "2026-11-28T15:30:00.000Z",
        iniciadoPorUid: verifierUid, verificadoPorUid: tenantUid, metodoVerificacion: "SESION_ADMIN_TENANT",
      },
    });
    await designationRef.set({
      schemaVersion: 1, projectId, empresaId, revision: 1, estado: "ACTIVO", canalVerificadoEn: "2026-11-28T15:30:00.000Z",
      contacto: {
        id: "contact-synthetic", canal: "EMAIL_VERIFICADO", destino: "synthetic@example.invalid",
        referenciaDesignacion: "REF-DESIGNACION-QA", designadoEn: designatedAt, verificadoPorUid: "operator-source-check",
      },
    });
    const pending = await listarDeclaracionesAnexoPendientes(db, verifierUid, platformToken);
    assert.equal(pending.length, 1);
    assert.equal(pending[0].declaracion.instrucciones.finalidades.includes("GESTIONAR_CUENTAS_POR_COBRAR"), true);

    const verifyInput = verification({ requestId: randomUUID(), empresaId, expectedRevision: 1 }); commandIds.push(verifyInput.requestId);
    await assert.rejects(verificarAnexoTenant(db, verifierUid, platformToken, {
      ...verification({ requestId: randomUUID(), empresaId, expectedRevision: 1 }), nombreComercialVerificado: "Nombre distinto",
    }, dependencies), /LEGAL_ANNEX_IDENTITY_MISMATCH/);
    await assert.rejects(verificarAnexoTenant(db, verifierUid, platformToken, {
      ...verification({ requestId: randomUUID(), empresaId, expectedRevision: 1 }), referenciaRepresentacion: "REF-DESIGNACION-DISTINTA",
    }, dependencies), /LEGAL_ANNEX_REPRESENTATION_MISMATCH/);
    const annexRecordRef = db.collection(TENANT_ANNEX_COLLECTION).doc(empresaId);
    const declarationRecordRef = db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(empresaId);
    const badAnnexLink = verification({ requestId: randomUUID(), empresaId, expectedRevision: 1 }); commandIds.push(badAnnexLink.requestId);
    await annexRecordRef.update({ declaracionRevision: 2 });
    await assert.rejects(verificarAnexoTenant(db, verifierUid, platformToken, badAnnexLink, dependencies), /LEGAL_ANNEX_SOURCE_MISMATCH/);
    await annexRecordRef.update({ declaracionRevision: 1 });
    const badDeclarationLink = verification({ requestId: randomUUID(), empresaId, expectedRevision: 1 }); commandIds.push(badDeclarationLink.requestId);
    await declarationRecordRef.update({ revisionAnexo: 2 });
    await assert.rejects(verificarAnexoTenant(db, verifierUid, platformToken, badDeclarationLink, dependencies), /LEGAL_ANNEX_SOURCE_MISMATCH/);
    await declarationRecordRef.update({ revisionAnexo: 1 });
    assert.equal((await db.collection(TENANT_ANNEX_COLLECTION).doc(empresaId).collection("versions").get()).size, 0, "una fuente cruzada no crea snapshots");
    const verified = await verificarAnexoTenant(db, verifierUid, platformToken, verifyInput, dependencies);
    assert.equal(verified.estado, "VERIFICADO");
    assert.equal(verified.revisionAnexo, 2);
    assert.equal((await annexRecordRef.get()).data()?.declaracionRevision, 1);
    assert.match(verified.sha256Anexo, /^[a-f0-9]{64}$/);
    assert.equal((await control.get()).data()?.revision, 6);
    assert.equal((await db.collection(TENANT_ANNEX_COLLECTION).doc(empresaId).collection("versions").doc("v000001").get()).exists, true);
    assert.equal((await db.collection(TENANT_ANNEX_COLLECTION).doc(empresaId).collection("versions").doc("v000002").get()).exists, true);
    const verifiedReplay = await verificarAnexoTenant(db, verifierUid, platformToken, verifyInput, dependencies);
    assert.equal(verifiedReplay.idempotente, true);
    assert.equal((await db.collection(TENANT_ANNEX_COLLECTION).doc(empresaId).collection("versions").get()).size, 2);

    const badRevokeLink = { requestId: randomUUID(), empresaId, expectedRevision: 2, motivoCodigo: "INSTRUCCION_REEMPLAZADA" } as const; commandIds.push(badRevokeLink.requestId);
    await annexRecordRef.update({ declaracionRevision: 99 });
    await assert.rejects(revocarVerificacionAnexoTenant(db, verifierUid, platformToken, badRevokeLink, dependencies), /LEGAL_ANNEX_SOURCE_MISMATCH/);
    await annexRecordRef.update({ declaracionRevision: 1 });
    const revokeInput = { requestId: randomUUID(), empresaId, expectedRevision: 2, motivoCodigo: "INSTRUCCION_REEMPLAZADA" } as const; commandIds.push(revokeInput.requestId);
    const revoked = await revocarVerificacionAnexoTenant(db, verifierUid, platformToken, revokeInput, dependencies);
    assert.equal(revoked.estado, "REVOCADO");
    assert.equal(revoked.revisionAnexo, 3);
    assert.equal((await control.get()).data()?.revision, 7);
    assert.equal((await acceptance.get()).exists, true);
    const revokedAnnex = (await db.collection(TENANT_ANNEX_COLLECTION).doc(empresaId).get()).data();
    assert.equal(revokedAnnex?.declaracionRevision, 1);
    assert.equal(crearSnapshotAnexoTenant({
      empresaId, projectId, authority: (await authorityRef.get()).data(),
      annexRecord: revokedAnnex, capacidadesContrato: ["BODEGA"],
    }).disponible, false, "una ficha revocada ya no produce un snapshot aceptable");
  } finally {
    await cleanupTenant(empresaId, [tenantUid, verifierUid], [tenantUid, verifierUid, unauthorizedUid]);
    await cleanupTenant(otherEmpresaId, [otherTenantUid, `other-unused-${suffix}`]);
    await db.collection("saas_operadores").doc(unauthorizedUid).delete().catch(() => undefined);
    for (const requestId of commandIds) await db.collection(TENANT_ANNEX_COMMANDS_COLLECTION).doc(`${empresaId}_${requestId}`).delete().catch(() => undefined);
  }
});

test("Emulator ADR-SAAS-116: el helper compartido invalida el control real y rechaza controles inconsistentes", { skip: !firestoreHost }, async () => {
  assert.match(firestoreHost ?? "", /^(127\.0\.0\.1|localhost):\d+$/);
  const suffix = randomUUID();
  const uid = `tenant-admin-${suffix}`;
  const empresaId = `tenant-${suffix}`;
  try {
    await makeTenant(uid, empresaId);
    const control = db.collection("saas_legal_release_controls").doc(empresaId);
    await control.set({ estado: "EXIGIBLE", revision: 1, aceptacion: { id: "acceptance-synthetic" } });
    const result = await declararAnexoTenant(tenantRequest(uid, empresaId, declaration(randomUUID())), {
      db, getUser: async () => ({ tokensValidAfterTime: "2020-01-01T00:00:00.000Z" }),
    });
    assert.equal(result.estado, "PENDIENTE_VERIFICACION");
    assert.equal((await control.get()).data()?.revision, 2);
    assert.equal((await control.get()).data()?.aceptacion, null);
    assert.equal((await control.get()).data()?.invalidacionFuente?.fuente, "ANEXO_TENANT");
    assert.equal((await db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(empresaId).get()).exists, true);

    await control.set({ estado: "EXIGIBLE", revision: "revision-no-valida", aceptacion: { id: "acceptance-synthetic-2" } });
    await assert.rejects(declararAnexoTenant(tenantRequest(uid, empresaId, {
      ...declaration(randomUUID()), expectedRevision: 1,
    }), { db, getUser: async () => ({ tokensValidAfterTime: "2020-01-01T00:00:00.000Z" }) }), /LEGAL_RELEASE_CONTROL_INVALID/);
    assert.equal((await control.get()).data()?.revision, "revision-no-valida", "el control inválido no se cambia");
    assert.equal((await db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(empresaId).get()).data()?.revision, 1, "la declaración y el control son atómicos");
  } finally {
    await cleanupTenant(empresaId, [uid, `unused-${suffix}`]);
  }
});
