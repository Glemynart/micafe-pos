import assert from "node:assert/strict";
import { createHash, randomUUID } from "node:crypto";
import { createRequire } from "node:module";
import path from "node:path";
import test from "node:test";
const functionsRequire = createRequire(path.resolve(__dirname, "../../functions/package.json"));
const { deleteApp, initializeApp } = functionsRequire("firebase-admin/app") as {
  deleteApp: typeof import("firebase-admin/app").deleteApp;
  initializeApp: typeof import("firebase-admin/app").initializeApp;
};
const { getFirestore } = functionsRequire("firebase-admin/firestore") as {
  getFirestore: typeof import("firebase-admin/firestore").getFirestore;
};
import { aceptarDocumentosLegalesTenant, consultarEstadoLegalTenant } from "../../functions/src/legal/handler";
import { BUNDLE_LEGAL_ACTUAL, type BundleLegal } from "../../functions/src/legal/catalog";
import { transicionarExigibilidadLegal } from "../../functions/src/legal/release-control";
import { LEGAL_RELEASE_CONTROL_COLLECTION, resolverExigibilidadLegalTenant } from "../../functions/src/legal/enforcement";
import { crearSnapshotAnexoTenant, sha256SubencargadosRegistry } from "../../functions/src/legal/tenant-annex";

const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;
const runId = randomUUID();
const empresaId = `legal-acceptance-${runId}`;
const uid = `admin-${runId}`;
const legacyDocumentHashes: Record<string, string> = {
  terminos: "e30ddea9e541af3cb21c15a959a0885bf8bcf1e604bb055dc1e62a2ae96074e0",
  "politica-tratamiento": "db8efb182873923c4769d0e65c44ad5027e7096b1739e419976414278a6e7572",
  "aviso-autorizacion": "9d9c57a830f5fca0bad7a101ed11f4803131f06ac78fb5c9b36713a9c48c4558",
  "anexo-tratamiento": "7364792855bc5593ba7ce960408ffb3a078d1523753c7272e67ffc5e36261487",
};
const bundle: BundleLegal = {
  ...BUNDLE_LEGAL_ACTUAL,
  id: "dusema-pos-2026-12-v0.18",
  estado: "EXIGIBLE",
  anexoModo: "FICHA_VERIFICADA",
  documentos: BUNDLE_LEGAL_ACTUAL.documentos.map((doc) => ({
    ...doc,
    version: "0.18",
    sha256: legacyDocumentHashes[doc.id],
    rutaPublica: `/legal/v0.18/${doc.id === "terminos" ? "terminos-servicio" : doc.id === "aviso-autorizacion" ? "aviso-autorizacion" : doc.id}.md`,
    estado: "PUBLICADO",
  })),
};
const snapshotContrato = {
  schemaVersion: 1,
  planId: "mvp_comercial",
  planVersion: 2,
  codigoPlan: "MVP_COMERCIAL",
  periodicidad: "ANUAL" as const,
  precio: { importe: 1800000, moneda: "COP" },
  capacidades: ["sell"],
  limites: {},
  sedeConceptual: { cantidad: 1 as const },
  fiscalidad: null,
  vigencia: { inicio: "2026-10-25", fin: "2026-11-09" },
};
const relacionId = "contrato-emulator";
const referenciaContrato = `relacion:${relacionId}`;
const periodoAnual = { inicio: "2026-11-07", fin: "2027-11-07" };

const standardBundle: BundleLegal = {
  ...BUNDLE_LEGAL_ACTUAL,
  id: "dusema-pos-2026-12-v0.19",
  estado: "EXIGIBLE",
  anexoModo: "ESTANDAR",
  documentos: BUNDLE_LEGAL_ACTUAL.documentos.map((doc) => ({
    ...doc,
    version: "0.19",
    sha256: {
      terminos: "ef89f35b6b10309124cd9b4ef13e9ae607f325f7b34210dc556c5315049a052b",
      "politica-tratamiento": "8182f6a6adfd30977f57e62137c5740a8b13a97eb7f5f56b9372db5c53f0b3f6",
      "aviso-autorizacion": "23b3693279af1d2e8c26c6bbc97d3a9e81da335888538d0945b715344e9919a4",
      "anexo-tratamiento": "a386a7dd80951a5677cb5cbbb2622088d1b93b3ceaa4a7f37505d54494005031",
    }[doc.id],
    estado: "PUBLICADO",
  })),
};

test("Emulator: recibo contractual es atómico, append-only e idempotente ante concurrencia", { skip: !emulatorHost }, async () => {
  if (!emulatorHost?.startsWith("127.0.0.1:") && !emulatorHost?.startsWith("localhost:")) throw new Error("La prueba exige Firestore Emulator en loopback.");
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) throw new Error("La prueba no debe usar credenciales reales.");
  const app = initializeApp({ projectId: "demo-legal-acceptance" }, `legal-${runId}`);
  const db = getFirestore(app);
  const empresaRef = db.collection("empresas").doc(empresaId);
  const empresaAjenaRef = db.collection("empresas").doc(`other-${runId}`);
  const membresiaRef = db.collection("membresias").doc(`${empresaId}_${uid}`);
  const suscripcionRef = db.collection("suscripciones").doc(empresaId);
  const relacionesRef = suscripcionRef.collection("relaciones");
  const releaseRef = db.collection(LEGAL_RELEASE_CONTROL_COLLECTION).doc(empresaId);
const annexAuthority = {
  schemaVersion: 1, projectId: "demo-legal-acceptance", empresaId, revision: 1, estado: "ACTIVO",
  contacto: { id: `contact-${runId}`, version: 1, designacionVersion: 1, canal: "EMAIL_VERIFICADO", designacionRef: `designation:${runId}`, pruebaCanalRef: `channel:${runId}`, designadoEn: "2026-11-27T15:00:00.000Z", verificadoEn: "2026-11-27T15:05:00.000Z", iniciadoPorUid: `operator-${runId}`, verificadoPorUid: uid, metodoVerificacion: "SESION_ADMIN_TENANT" },
};
const annexRecord = {
  schemaVersion: 1, empresaId, revision: 1, declaracionRevision: 1, estado: "VERIFICADO",
  perfil: { referenciaVerificacion: `profile:${runId}`, nombreComercial: "Empresa sintética", tipoPersona: "NATURAL", estado: "VERIFICADO", verificadoEn: "2026-11-27T15:00:00.000Z" },
  representante: { referenciaDesignacion: `representative:${runId}`, estado: "VERIFICADO", designadoEn: "2026-11-27T15:00:00.000Z" }, capacidades: ["sell"],
  instrucciones: { referencia: `instruction:${runId}`, estado: "CONFIRMADAS", confirmadasPorAdmin: uid, confirmadasEn: "2026-11-27T15:10:00.000Z", titulares: ["CLIENTES"], categoriasDatos: ["TRANSACCIONES_COMERCIALES"], finalidades: ["OPERAR_EL_POS"], instruccionSalida: "DEVOLVER_Y_SUPRIMIR_SEGUN_RETENCIONES" },
  subencargados: { estadoRegistro: "VERIFICADO", versionRegistro: 1, sha256Registro: sha256SubencargadosRegistry([{ id: "provider-synthetic", producto: "Proveedor sintético", finalidad: "Prueba", paisIso2: "CO", instrumentoRef: `instrument:${runId}` }]), verificadoEn: "2026-11-27T15:15:00.000Z", entradas: [{ id: "provider-synthetic", producto: "Proveedor sintético", finalidad: "Prueba", paisIso2: "CO", instrumentoRef: `instrument:${runId}`, estado: "VERIFICADO" }] },
  conservacion: { estado: "VERIFICADO", version: 1, sha256: "b".repeat(64), respaldoRef: `backup:${runId}`, verificadoEn: "2026-11-27T15:20:00.000Z" },
  seguridad: { estado: "VERIFICADO", version: 1, sha256: "c".repeat(64), controlesRef: `controls:${runId}`, verificadoEn: "2026-11-27T15:25:00.000Z" },
};
const annexResult = crearSnapshotAnexoTenant({ empresaId, projectId: "demo-legal-acceptance", authority: annexAuthority, annexRecord, capacidadesContrato: snapshotContrato.capacidades });
if (!annexResult.disponible) throw new Error("La fixture sintética del anexo está incompleta.");
const request = { auth: { uid, token: { empresaId, rol: "admin", auth_time: 1_700_000_000 } }, data: { bundleId: bundle.id, aceptoTerminos: true, aceptoAnexo: true, declaroFacultad: true, confirmoInstruccionesAnexo: true, sha256AnexoTenant: annexResult.sha256, correlationId: `corr-${runId}`, referenciaContrato } };
const dependencies = { db, bundle, projectId: "demo-legal-acceptance", getUser: async () => ({ disabled: false }), exigirTenant: async () => ({ id: empresaId, estado: "trial", rol: "admin", permisos: [], paisFiscal: "CO" }) as any } as any;
  try {
    await empresaRef.set({ estado: "activa", nombreComercial: "Empresa sintética" });
    await membresiaRef.set({ empresaId, uid, rol: "admin", estado: "activa", activo: true });
    await suscripcionRef.set({ empresaId, revision: 1, estado: "trialing", trialFin: "2026-11-09" });
    await db.collection("saas_export_contact_authorities").doc(empresaId).set(annexAuthority);
    await db.collection("saas_export_contact_designations").doc(empresaId).set({
      schemaVersion: 1, projectId: "demo-legal-acceptance", empresaId, revision: 1, estado: "ACTIVO",
      canalVerificadoEn: "2026-11-27T15:05:00.000Z",
      contacto: {
        id: `contact-${runId}`, canal: "EMAIL_VERIFICADO", destino: "synthetic-contact@example.invalid",
        referenciaDesignacion: `designation:${runId}`, designadoEn: "2026-11-27T15:00:00.000Z",
        verificadoPorUid: uid,
      },
    });
    await db.collection("saas_legal_tenant_annexes").doc(empresaId).set(annexRecord);
    await relacionesRef.doc("_vigente").set({ relacionVigenteId: relacionId });
    await relacionesRef.doc(relacionId).set({
      relacionId, empresaId, schemaVersion: 1, revision: 1, estado: "active",
      periodoInicio: periodoAnual.inicio, periodoFin: periodoAnual.fin, snapshotContrato,
    });
    const operadorUid = `operador-${runId}`;
    const saas = { operador: true, versionAutorizacion: 1, facultades: ["LEGAL_RELEASE_GOBERNAR"] };
    await db.collection("saas_operadores").doc(operadorUid).set({
      schemaVersion: 1, uid: operadorUid, estado: "ACTIVO",
      facultades: saas.facultades, versionAutorizacion: saas.versionAutorizacion,
    });
    const opcionesRelease = { allowedTenantId: empresaId, bundle, projectId: "demo-legal-acceptance" };
    const comandoRelease = (destino: "PREPARACION" | "EXIGIBLE", expectedRevision: number) => ({
      empresaId, destino, expectedRevision,
      commandId: `cmd-${expectedRevision}-${runId}`,
      idempotencyKey: `idem-${expectedRevision}-${runId}`,
      correlationId: `corr-${expectedRevision}-${runId}`,
      causationId: null,
      motivoCodigo: "PRUEBA_RELEASE_SINTETICO",
    });
    const preparada = await transicionarExigibilidadLegal(db, operadorUid, { saas }, comandoRelease("PREPARACION", 0), opcionesRelease);
    const activada = await transicionarExigibilidadLegal(db, operadorUid, { saas }, comandoRelease("EXIGIBLE", preparada.revision), opcionesRelease);
    assert.equal(activada.estado, "EXIGIBLE");
    assert.equal(activada.bundleId, bundle.id);
    const opcionesExigibilidad = { bundle, projectId: "demo-legal-acceptance" };
    const pendiente = await resolverExigibilidadLegalTenant(db, empresaId, opcionesExigibilidad);
    assert.equal(pendiente.estado, "EXIGIBLE");
    assert.equal(pendiente.aceptacionValida, false);
    const [first, replay] = await Promise.all([
      aceptarDocumentosLegalesTenant(request, dependencies),
      aceptarDocumentosLegalesTenant({
        ...request,
        data: { ...request.data, correlationId: `retry-${runId}` },
      }, dependencies),
    ]);
    const records = await empresaRef.collection("aceptacionesLegales").get();
    assert.deepEqual([first.idempotente, replay.idempotente].sort(), [false, true]);
    assert.equal(first.aceptacionId, replay.aceptacionId);
    assert.equal(records.size, 1);
    assert.equal(records.docs[0].data().empresaId, empresaId);
    assert.equal(records.docs[0].data().referenciaContrato, referenciaContrato);
    assert.match(records.docs[0].data().sha256CondicionesComerciales, /^[a-f0-9]{64}$/);
    assert.equal(records.docs[0].data().condicionesComerciales.precio.importe, 1800000);
    assert.deepEqual(records.docs[0].data().condicionesComerciales.vigencia, periodoAnual);
    const vigente = await resolverExigibilidadLegalTenant(db, empresaId, opcionesExigibilidad);
    assert.equal(vigente.estado, "EXIGIBLE");
    assert.equal(vigente.aceptacionValida, true);
    assert.equal(records.docs[0].data().aceptadoEn.toDate() instanceof Date, true);
    const batch = db.batch();
    for (let i = 0; i < 51; i++) {
      const actor = `admin-history-${i}`;
      const id = createHash("sha256").update([empresaId, referenciaContrato, actor, bundle.id, annexResult.sha256].join("\n")).digest("hex");
      batch.create(empresaRef.collection("aceptacionesLegales").doc(id), { ...records.docs[0].data(), aceptacionId: id, uid: actor });
    }
    await batch.commit();
    await empresaAjenaRef.collection("aceptacionesLegales").doc("foreign").set({ uid: "FOREIGN_SHOULD_NOT_APPEAR" });
    const firstPage = await consultarEstadoLegalTenant({ ...request, data: {} }, dependencies);
    assert.deepEqual(firstPage.condicionesComerciales?.vigencia, periodoAnual);
    assert.equal(firstPage.historial.length, 50);
    assert.ok(firstPage.siguienteCursor);
    const secondPage = await consultarEstadoLegalTenant({ ...request, data: { cursor: firstPage.siguienteCursor } }, dependencies);
    assert.equal(secondPage.historial.length, 2);
    assert.equal(secondPage.siguienteCursor, null);
    assert.equal(new Set([...firstPage.historial, ...secondPage.historial].map(item => item.aceptacionId)).size, 52);
    assert.doesNotMatch(JSON.stringify([firstPage.historial, secondPage.historial]), /FOREIGN_SHOULD_NOT_APPEAR/);
  } finally {
    const receipts = await empresaRef.collection("aceptacionesLegales").get();
    await Promise.all(receipts.docs.map((doc) => doc.ref.delete()));
    await Promise.all([empresaAjenaRef.collection("aceptacionesLegales").doc("foreign").delete(), empresaRef.delete(), membresiaRef.delete(), relacionesRef.doc("_vigente").delete(), relacionesRef.doc(relacionId).delete(), suscripcionRef.delete(), releaseRef.delete(), db.collection("saas_export_contact_authorities").doc(empresaId).delete(), db.collection("saas_export_contact_designations").doc(empresaId).delete(), db.collection("saas_legal_tenant_annexes").doc(empresaId).delete()]);
    await deleteApp(app);
  }
});

test("Emulator ADR-SAAS-121: aceptación estándar idempotente, sin ficha privada y ligada al tenant", { skip: !emulatorHost }, async () => {
  if (!emulatorHost?.startsWith("127.0.0.1:") && !emulatorHost?.startsWith("localhost:")) throw new Error("La prueba exige Firestore Emulator en loopback.");
  if (process.env.GOOGLE_APPLICATION_CREDENTIALS) throw new Error("La prueba no debe usar credenciales reales.");
  const app = initializeApp({ projectId: "demo-legal-acceptance" }, `legal-standard-${runId}`);
  const db = getFirestore(app);
  const tenant = `standard-tenant-${runId}`;
  const adminUid = `standard-admin-${runId}`;
  const operatorUid = `standard-operator-${runId}`;
  const empresaRef = db.collection("empresas").doc(tenant);
  const membershipRef = db.collection("membresias").doc(`${tenant}_${adminUid}`);
  const subscriptionRef = db.collection("suscripciones").doc(tenant);
  const releaseRef = db.collection(LEGAL_RELEASE_CONTROL_COLLECTION).doc(tenant);
  const receiptsRef = empresaRef.collection("aceptacionesLegales");
  const snapshot = {
    schemaVersion: 1, planId: "mvp_comercial", planVersion: 2, codigoPlan: "MVP_COMERCIAL",
    periodicidad: "ANUAL" as const, precio: { importe: 1800000, moneda: "COP" }, capacidades: ["sell", "inventory"],
    limites: {}, sedeConceptual: { cantidad: 1 as const }, fiscalidad: null,
    vigencia: { inicio: periodoAnual.inicio, fin: periodoAnual.fin },
  };
  const projectOperatorToken = { saas: { operador: true, versionAutorizacion: 1, facultades: ["LEGAL_RELEASE_GOBERNAR"] } };
  const command = (destino: "PREPARACION" | "EXIGIBLE", expectedRevision: number) => ({
    empresaId: tenant, destino, expectedRevision,
    commandId: `standard-command-${destino}-${runId}`,
    idempotencyKey: `standard-idem-${destino}-${runId}`,
    correlationId: `standard-correlation-${destino}-${runId}`,
    causationId: null, motivoCodigo: "ADR_SAAS_121_EMULATOR",
  });
  const dependencies = {
    db, bundle: standardBundle,
    exigirTenant: async () => ({ id: tenant, estado: "trial", rol: "admin", permisos: [], paisFiscal: "CO" }) as any,
    getUser: async () => ({ disabled: false }),
  } as any;
  try {
    await empresaRef.set({ empresaId: tenant, estado: "trial", nombreComercial: "Tenant sintético" });
    await membershipRef.set({ empresaId: tenant, uid: adminUid, rol: "admin", estado: "activa", activo: true });
    await subscriptionRef.set({ empresaId: tenant, revision: 1, estado: "trialing", trialFin: periodoAnual.fin, snapshotContrato: snapshot });
    await db.collection("saas_operadores").doc(operatorUid).set({
      schemaVersion: 1, uid: operatorUid, estado: "ACTIVO", facultades: ["LEGAL_RELEASE_GOBERNAR"], versionAutorizacion: 1,
    });
    const releaseOptions = { allowedTenantId: tenant, bundle: standardBundle, now: () => new Date("2026-12-10T17:00:00.000Z") };
    const prepared = await transicionarExigibilidadLegal(db, operatorUid, projectOperatorToken, command("PREPARACION", 0), releaseOptions);
    const active = await transicionarExigibilidadLegal(db, operatorUid, projectOperatorToken, command("EXIGIBLE", prepared.revision), releaseOptions);
    assert.equal(active.estado, "EXIGIBLE");
    const release = (await releaseRef.get()).data();
    assert.equal(release?.fuentesAnexoTenant?.modo, "ESTANDAR");
    assert.equal(release?.fuentesAnexoTenant?.documento?.sha256, standardBundle.documentos.find((doc) => doc.id === "anexo-tratamiento")?.sha256);
    assert.equal(release?.revisionAnexoTenant, null);

    const currentAnnex = await consultarEstadoLegalTenant({
      auth: { uid: adminUid, token: { empresaId: tenant, rol: "admin", auth_time: 1_700_000_000 } }, data: {},
    }, dependencies);
    assert.equal(currentAnnex.estado, "EXIGIBLE");
    assert.equal(currentAnnex.aceptacionDisponible, true);
    assert.equal(currentAnnex.anexoModo, "ESTANDAR");
    assert.equal(currentAnnex.anexoTenant?.schemaVersion, 2);
    assert.equal((await db.collection("saas_legal_tenant_annexes").doc(tenant).get()).exists, false);
    assert.equal((await db.collection("saas_export_contact_authorities").doc(tenant).get()).exists, false);

    const request = {
      auth: { uid: adminUid, token: { empresaId: tenant, rol: "admin", auth_time: 1_700_000_000 } },
      data: {
        bundleId: standardBundle.id, aceptoTerminos: true, aceptoAnexo: true, declaroFacultad: true,
        sha256AnexoTenant: currentAnnex.sha256AnexoTenant, correlationId: `accept-standard-${runId}`,
        referenciaContrato: currentAnnex.condicionesComerciales?.referenciaContrato,
      },
    };
    const [first, replay] = await Promise.all([
      aceptarDocumentosLegalesTenant(request, dependencies),
      aceptarDocumentosLegalesTenant({ ...request, data: { ...request.data, correlationId: `accept-retry-${runId}` } }, dependencies),
    ]);
    const receipts = await receiptsRef.get();
    assert.deepEqual([first.idempotente, replay.idempotente].sort(), [false, true]);
    assert.equal(first.aceptacionId, replay.aceptacionId);
    assert.equal(receipts.size, 1);
    const receipt = receipts.docs[0].data();
    assert.equal(receipt.schemaVersion, 3);
    assert.equal(receipt.modoAnexo, "ESTANDAR");
    assert.deepEqual(Object.keys(receipt.anexoTenant).sort(), ["bundleId", "documento", "empresaId", "schemaVersion"]);
    assert.equal(receipt.empresaId, tenant);
    assert.equal(receipt.uid, adminUid);
    assert.equal(receipt.facultadRepresentacionDeclarada, true);
    const valid = await resolverExigibilidadLegalTenant(db, tenant, { bundle: standardBundle });
    assert.equal(valid.aceptacionValida, true);

    const wrongTenantRequest = {
      ...request,
      auth: { uid: adminUid, token: { empresaId: `other-${tenant}`, rol: "admin", auth_time: 1_700_000_000 } },
      data: { ...request.data, correlationId: `wrong-tenant-${runId}` },
    };
    await assert.rejects(aceptarDocumentosLegalesTenant(wrongTenantRequest, dependencies));
    assert.equal((await receiptsRef.get()).size, 1);
  } finally {
    const receipts = await receiptsRef.get();
    await Promise.all(receipts.docs.map((doc) => doc.ref.delete()));
    await Promise.all([
      membershipRef.delete(), empresaRef.delete(), subscriptionRef.delete(), releaseRef.delete(),
      db.collection("saas_operadores").doc(operatorUid).delete(),
      db.collection("saas_legal_tenant_annexes").doc(tenant).delete(),
      db.collection("saas_export_contact_authorities").doc(tenant).delete(),
      db.collection("saas_export_contact_designations").doc(tenant).delete(),
    ]);
    await deleteApp(app);
  }
});
