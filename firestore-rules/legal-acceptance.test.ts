import { after, before, test } from "node:test";
import { randomUUID } from "node:crypto";
import { BUNDLE_LEGAL_ACTUAL } from "../lib/legal/legal-bundle";
import { fixtures } from "./fixtures";
import { cleanupRulesTestEnvironment, clearRulesData, contextFor, expectAllowed, expectDenied, rulesTestEnvironment, seedDocument } from "./test-helpers";

before(async () => { await rulesTestEnvironment(); });
after(async () => { await cleanupRulesTestEnvironment(); });

test("ADR-SAAS-099: el recibo legal es inaccesible directamente desde clientes", async () => {
  const suffix = randomUUID();
  const path = `empresas/empresa-a/aceptacionesLegales/${suffix}`;
  await seedDocument(path, { empresaId: "empresa-a", uid: fixtures.tenantA.admin.uid, bundleId: "bundle-sintetico" });
  const admin = await contextFor(fixtures.tenantA.admin);
  const seller = await contextFor(fixtures.tenantA.vendedor);
  const otherTenant = await contextFor(fixtures.tenantB.admin);
  const anonymous = await contextFor(fixtures.anonimo);
  for (const db of [admin.firestore(), seller.firestore(), otherTenant.firestore(), anonymous.firestore()]) {
    await expectDenied(db.doc(path).get());
    await expectDenied(db.doc(path).set({ empresaId: "empresa-a", bundleId: "alterado" }));
    await expectDenied(db.doc(path).delete());
    await expectDenied(db.collection("empresas/empresa-a/aceptacionesLegales").get());
  }
});

test("ADR-SAAS-115: el release exigible bloquea el tenant sin recibo y acepta la proyección válida", async () => {
  await clearRulesData();
  const admin = (await contextFor(fixtures.tenantA.admin)).firestore();
  const seller = (await contextFor(fixtures.tenantA.vendedor)).firestore();
  const neighbor = (await contextFor(fixtures.tenantB.admin)).firestore();
  const releasePath = "saas_legal_release_controls/empresa-a";
  const receiptId = "a".repeat(64);
  // Este escenario conserva el contrato de recibo v2 y la ficha de tenant
  // del release 0.18. El flujo estándar v0.19 se cubre en ADR-SAAS-121.
  const bundleId = "dusema-pos-2026-12-v0.18";
  const docs = [
    { id: "terminos", version: "0.18", sha256: "e30ddea9e541af3cb21c15a959a0885bf8bcf1e604bb055dc1e62a2ae96074e0" },
    { id: "anexo-tratamiento", version: "0.18", sha256: "7364792855bc5593ba7ce960408ffb3a078d1523753c7272e67ffc5e36261487" },
  ];
  const sourceRevisions = { revisionAnexoTenant: 3, revisionAutoridadContacto: 4, revisionDesignacionContacto: 5 };
  await seedDocument("configuraciones/empresa-a", { empresaId: "empresa-a", vertical: "GENERAL" });
  await seedDocument("saas_legal_tenant_annexes/empresa-a", { empresaId: "empresa-a", estado: "VERIFICADO", revision: sourceRevisions.revisionAnexoTenant });
  await seedDocument("saas_export_contact_authorities/empresa-a", {
    empresaId: "empresa-a", estado: "ACTIVO", revision: sourceRevisions.revisionAutoridadContacto,
    contacto: { id: "contact-synthetic", designacionVersion: sourceRevisions.revisionDesignacionContacto, designacionRef: "designation:synthetic" },
  });
  await seedDocument("saas_export_contact_designations/empresa-a", {
    empresaId: "empresa-a", estado: "ACTIVO", revision: sourceRevisions.revisionDesignacionContacto,
    contacto: { id: "contact-synthetic", referenciaDesignacion: "designation:synthetic" },
  });
  const receiptPath = `empresas/empresa-a/aceptacionesLegales/${receiptId}`;
  const relationId = "contrato-sintetico";
  const snapshotContrato = {
    schemaVersion: 1, planId: "mvp_comercial", planVersion: 2, codigoPlan: "MVP_COMERCIAL",
    periodicidad: "ANUAL", precio: { importe: 1800000, moneda: "COP" }, capacidades: ["sell"],
    limites: {}, sedeConceptual: { cantidad: 1 }, fiscalidad: null,
    vigencia: { inicio: "2026-11-01", fin: "2027-11-01" },
  };
  await seedDocument("suscripciones/empresa-a", { empresaId: "empresa-a", revision: 1, estado: "trialing", snapshotContrato });
  await seedDocument(`suscripciones/empresa-a/relaciones/_vigente`, { relacionVigenteId: relationId });
  await seedDocument(`suscripciones/empresa-a/relaciones/${relationId}`, {
    empresaId: "empresa-a", relacionId: relationId, revision: 1, estado: "trialing", snapshotContrato,
  });
  await seedDocument("clientes/legal-release-fixture", { empresaId: "empresa-a", nombre: "Cliente sintético" });
  await seedDocument(releasePath, {
    schemaVersion: 1,
    empresaId: "empresa-a",
    estado: "EXIGIBLE",
    revision: 4,
    bundleId,
    referenciaContrato: "relacion:contrato-sintetico",
    revisionContrato: 1,
    relacionVigenteId: relationId,
    estadoContrato: "trialing",
    snapshotContrato,
    vigenciaComercialFin: new Date("2027-11-01T00:00:00.000Z"),
    sha256CondicionesComerciales: "c".repeat(64),
    sha256AnexoTenant: "d".repeat(64),
    ...sourceRevisions,
    documentos: docs,
    aceptacion: null,
  });

  await expectDenied(admin.doc("clientes/legal-release-fixture").get());
  await expectDenied(seller.doc("clientes/legal-release-fixture").get());
  await expectDenied(admin.doc("clientes/legal-release-create").set({ empresaId: "empresa-a", nombre: "Bloqueado" }));
  await expectDenied(neighbor.doc("clientes/legal-release-fixture").get());

  await seedDocument(receiptPath, {
    schemaVersion: 2,
    empresaId: "empresa-a",
    aceptacionId: receiptId,
    uid: fixtures.tenantA.admin.uid,
    relacion: "ADMIN_TENANT_REPRESENTANTE_DECLARADO",
    facultadRepresentacionDeclarada: true,
    bundleId,
    referenciaContrato: "relacion:contrato-sintetico",
    sha256CondicionesComerciales: "c".repeat(64),
    sha256AnexoTenant: "d".repeat(64),
    documentos: docs,
  });
  await seedDocument(releasePath, {
    schemaVersion: 1,
    empresaId: "empresa-a",
    estado: "EXIGIBLE",
    revision: 4,
    bundleId,
    referenciaContrato: "relacion:contrato-sintetico",
    revisionContrato: 1,
    relacionVigenteId: relationId,
    estadoContrato: "trialing",
    snapshotContrato,
    vigenciaComercialFin: new Date("2027-11-01T00:00:00.000Z"),
    sha256CondicionesComerciales: "c".repeat(64),
    sha256AnexoTenant: "d".repeat(64),
    ...sourceRevisions,
    documentos: docs,
    aceptacion: {
      aceptacionId: receiptId,
      uid: fixtures.tenantA.admin.uid,
      bundleId,
      referenciaContrato: "relacion:contrato-sintetico",
      sha256CondicionesComerciales: "c".repeat(64),
      sha256AnexoTenant: "d".repeat(64),
      documentos: docs,
      revisionExigibilidad: 4,
    },
  });

  await expectAllowed(admin.doc("clientes/legal-release-fixture").get());
  await expectAllowed(seller.doc("clientes/legal-release-fixture").get());
  await expectAllowed(admin.doc("clientes/legal-release-create").set({ empresaId: "empresa-a", nombre: "Permitido" }));
  await expectDenied(admin.doc(releasePath).get());
  await expectDenied(admin.doc(releasePath).set({ estado: "PAUSADA" }));

  const staleBundleId = `${bundleId}-stale`;
  const staleDocs = docs.map((doc) => ({ ...doc, sha256: "e".repeat(64) }));
  await seedDocument(receiptPath, {
    schemaVersion: 2, empresaId: "empresa-a", aceptacionId: receiptId, uid: fixtures.tenantA.admin.uid,
    relacion: "ADMIN_TENANT_REPRESENTANTE_DECLARADO", facultadRepresentacionDeclarada: true,
    bundleId: staleBundleId, referenciaContrato: "relacion:contrato-sintetico",
    sha256CondicionesComerciales: "c".repeat(64), sha256AnexoTenant: "d".repeat(64), documentos: staleDocs,
  });
  await seedDocument(releasePath, {
    schemaVersion: 1, empresaId: "empresa-a", estado: "EXIGIBLE", revision: 4,
    bundleId: staleBundleId, referenciaContrato: "relacion:contrato-sintetico",
    revisionContrato: 1, relacionVigenteId: relationId, estadoContrato: "trialing", snapshotContrato,
    vigenciaComercialFin: new Date("2027-11-01T00:00:00.000Z"),
    sha256CondicionesComerciales: "c".repeat(64), sha256AnexoTenant: "d".repeat(64),
    ...sourceRevisions, documentos: staleDocs,
    aceptacion: {
      aceptacionId: receiptId, uid: fixtures.tenantA.admin.uid, bundleId: staleBundleId,
      referenciaContrato: "relacion:contrato-sintetico", sha256CondicionesComerciales: "c".repeat(64),
      sha256AnexoTenant: "d".repeat(64), documentos: staleDocs, revisionExigibilidad: 4,
    },
  });
  await expectDenied(admin.doc("clientes/legal-release-fixture").get());

  const validReceipt = {
    schemaVersion: 2, empresaId: "empresa-a", aceptacionId: receiptId, uid: fixtures.tenantA.admin.uid,
    relacion: "ADMIN_TENANT_REPRESENTANTE_DECLARADO", facultadRepresentacionDeclarada: true,
    bundleId, referenciaContrato: "relacion:contrato-sintetico",
    sha256CondicionesComerciales: "c".repeat(64), sha256AnexoTenant: "d".repeat(64), documentos: docs,
  };
  const validAcceptance = {
    aceptacionId: receiptId, uid: fixtures.tenantA.admin.uid, bundleId,
    referenciaContrato: "relacion:contrato-sintetico", sha256CondicionesComerciales: "c".repeat(64),
    sha256AnexoTenant: "d".repeat(64), documentos: docs, revisionExigibilidad: 4,
  };
  const validControl = {
    schemaVersion: 1, empresaId: "empresa-a", estado: "EXIGIBLE", revision: 4,
    bundleId, referenciaContrato: "relacion:contrato-sintetico",
    revisionContrato: 1, relacionVigenteId: relationId, estadoContrato: "trialing", snapshotContrato,
    vigenciaComercialFin: new Date("2027-11-01T00:00:00.000Z"),
    sha256CondicionesComerciales: "c".repeat(64), sha256AnexoTenant: "d".repeat(64),
    ...sourceRevisions, documentos: docs, aceptacion: validAcceptance,
  };
  await seedDocument(receiptPath, validReceipt);
  await seedDocument(releasePath, validControl);

  // Los escritores Admin SDK invalidan control y proyección en la misma
  // transacción que cambia una fuente. Rules rechaza la revisión antigua sin
  // gastar tres accesos de documento adicionales por operación cliente.
  await seedDocument(releasePath, { ...validControl, revision: 5, aceptacion: null });
  await expectDenied(admin.doc("clientes/legal-release-fixture").get());
  await seedDocument(releasePath, validControl);
  await expectAllowed(admin.doc("clientes/legal-release-fixture").get());

  await seedDocument(`suscripciones/empresa-a/relaciones/${relationId}`, {
    empresaId: "empresa-a", relacionId: relationId, revision: 2, estado: "trialing",
    snapshotContrato: { ...snapshotContrato, precio: { importe: 1900000, moneda: "COP" } },
  });
  await expectDenied(admin.doc("clientes/legal-release-fixture").get());
  await seedDocument(`suscripciones/empresa-a/relaciones/${relationId}`, {
    empresaId: "empresa-a", relacionId: relationId, revision: 1, estado: "trialing", snapshotContrato,
  });
  await seedDocument(releasePath, { vigenciaComercialFin: new Date("2020-01-01T00:00:00.000Z") });
  await expectDenied(admin.doc("clientes/legal-release-fixture").get());
});

test("ADR-SAAS-115: preparación y pausa no alteran otros tenants ni requieren recibo", async () => {
  await clearRulesData();
  const adminA = (await contextFor(fixtures.tenantA.admin)).firestore();
  await seedDocument("saas_legal_release_controls/empresa-a", {
    schemaVersion: 1, empresaId: "empresa-a", estado: "PREPARACION", revision: 1,
  });
  await seedDocument("clientes/legal-release-preparation", { empresaId: "empresa-a", nombre: "Sintético" });
  await expectAllowed(adminA.doc("clientes/legal-release-preparation").get());

  await seedDocument("saas_legal_release_controls/empresa-a", {
    schemaVersion: 1, empresaId: "empresa-a", estado: "PAUSADA", revision: 2,
  });
  await expectAllowed(adminA.doc("clientes/legal-release-preparation").get());
});

test("ADR-SAAS-121: el recibo estándar valida el Anexo mínimo sin depender de la ficha particular", async () => {
  await clearRulesData();
  const admin = (await contextFor(fixtures.tenantA.admin)).firestore();
  const seller = (await contextFor(fixtures.tenantA.vendedor)).firestore();
  const neighbor = (await contextFor(fixtures.tenantB.admin)).firestore();
  const tenantId = "empresa-a";
  const releasePath = `saas_legal_release_controls/${tenantId}`;
  const receiptId = "9".repeat(64);
  const bundleId = "dusema-pos-2026-12-v0.19";
  const terms = { id: "terminos", version: "0.19", sha256: "ef89f35b6b10309124cd9b4ef13e9ae607f325f7b34210dc556c5315049a052b" };
  const annex = { id: "anexo-tratamiento", version: "0.19", sha256: "a386a7dd80951a5677cb5cbbb2622088d1b93b3ceaa4a7f37505d54494005031" };
  const documents = [terms, annex];
  const annexSources = { modo: "ESTANDAR", bundleId, documento: annex };
  const receiptPath = `empresas/${tenantId}/aceptacionesLegales/${receiptId}`;
  const contract = {
    schemaVersion: 1, planId: "mvp_comercial", planVersion: 2, codigoPlan: "MVP_COMERCIAL",
    periodicidad: "ANUAL", precio: { importe: 1800000, moneda: "COP" }, capacidades: ["sell"],
    limites: {}, sedeConceptual: { cantidad: 1 }, fiscalidad: null,
    vigencia: { inicio: "2026-11-01", fin: "2027-11-01" },
  };
  const conditionsHash = "c".repeat(64);
  const annexHash = "d".repeat(64);
  const acceptance = {
    aceptacionId: receiptId, uid: fixtures.tenantA.admin.uid, modoAnexo: "ESTANDAR",
    bundleId, referenciaContrato: "suscripcion:r1", sha256CondicionesComerciales: conditionsHash,
    sha256AnexoTenant: annexHash, documentos: documents, revisionExigibilidad: 2,
  };
  const control = {
    schemaVersion: 1, empresaId: tenantId, estado: "EXIGIBLE", revision: 2, bundleId,
    referenciaContrato: "suscripcion:r1", revisionContrato: 1, relacionVigenteId: null,
    estadoContrato: "trialing", snapshotContrato: contract,
    vigenciaComercialFin: new Date("2027-11-01T00:00:00.000Z"),
    sha256CondicionesComerciales: conditionsHash, sha256AnexoTenant: annexHash,
    fuentesAnexoTenant: annexSources,
    revisionAnexoTenant: null, revisionAutoridadContacto: null, revisionDesignacionContacto: null,
    documentos: documents, aceptacion: acceptance,
  };
  await seedDocument("configuraciones/empresa-a", { empresaId: tenantId, vertical: "GENERAL" });
  await seedDocument(`suscripciones/${tenantId}`, { empresaId: tenantId, revision: 1, estado: "trialing", snapshotContrato: contract });
  await seedDocument(`clientes/${tenantId}-standard-acceptance`, { empresaId: tenantId, nombre: "Fixture estándar" });
  await seedDocument(receiptPath, {
    schemaVersion: 3, empresaId: tenantId, aceptacionId: receiptId, uid: fixtures.tenantA.admin.uid,
    relacion: "ADMIN_TENANT_REPRESENTANTE_DECLARADO", facultadRepresentacionDeclarada: true,
    bundleId, referenciaContrato: "suscripcion:r1", sha256CondicionesComerciales: conditionsHash,
    sha256AnexoTenant: annexHash,
    anexoTenant: { schemaVersion: 2, empresaId: tenantId, bundleId, documento: annex },
    modoAnexo: "ESTANDAR", documentos: documents,
  });
  await seedDocument(releasePath, control);

  await expectAllowed(admin.doc(`clientes/${tenantId}-standard-acceptance`).get());
  await expectAllowed(seller.doc(`clientes/${tenantId}-standard-acceptance`).get());
  await expectDenied(neighbor.doc(`clientes/${tenantId}-standard-acceptance`).get());

  await seedDocument(releasePath, {
    ...control,
    fuentesAnexoTenant: { ...annexSources, instrucciones: "no debe persistirse aquí" },
  });
  await expectDenied(admin.doc(`clientes/${tenantId}-standard-acceptance`).get());

  await seedDocument(releasePath, control);
  await seedDocument(receiptPath, {
    schemaVersion: 3, empresaId: tenantId, aceptacionId: receiptId, uid: fixtures.tenantA.admin.uid,
    relacion: "ADMIN_TENANT_REPRESENTANTE_DECLARADO", facultadRepresentacionDeclarada: true,
    bundleId, referenciaContrato: "suscripcion:r1", sha256CondicionesComerciales: conditionsHash,
    sha256AnexoTenant: annexHash,
    anexoTenant: { schemaVersion: 2, empresaId: tenantId, bundleId, documento: annex, instrucciones: "dato indebido" },
    modoAnexo: "ESTANDAR", documentos: documents,
  });
  await expectDenied(admin.doc(`clientes/${tenantId}-standard-acceptance`).get());
});

test("ADR-SAAS-107/108/112: autoridad, destino de contacto y ficha específica son inaccesibles desde clientes", async () => {
  await clearRulesData();
  const suffix = randomUUID();
  const contactPath = `saas_export_contact_authorities/${suffix}`;
  const challengePath = `${contactPath}/challenges/ch-${suffix}`;
  const challengeLimitPath = `${contactPath}/challenge_limits/v000001`;
  const eventPath = `${contactPath}/events/e-${suffix}`;
  const versionPath = `${contactPath}/versions/v000001`;
  const designationPath = `saas_export_contact_designations/${suffix}`;
  const designationEventPath = `${designationPath}/events/e-${suffix}`;
  const annexPath = `saas_legal_tenant_annexes/${suffix}`;
  const annexVersionPath = `${annexPath}/versions/v000001`;
  await seedDocument(contactPath, { empresaId: suffix, estado: "ACTIVO" });
  await seedDocument(challengePath, { empresaId: suffix, tokenSha256: "synthetic" });
  await seedDocument(eventPath, { empresaId: suffix, tipo: "CONTACTO_VERIFICADO" });
  await seedDocument(versionPath, { empresaId: suffix, version: 1 });
  await seedDocument(designationPath, { empresaId: suffix, estado: "ACTIVO", contacto: { destino: "synthetic@example.invalid" } });
  await seedDocument(designationEventPath, { empresaId: suffix, tipo: "DESIGNACION_PROPUESTA" });
  await seedDocument(annexPath, { empresaId: suffix, schemaVersion: 1 });
  await seedDocument(annexVersionPath, { empresaId: suffix, revision: 1 });
  const clients = [
    (await contextFor(fixtures.tenantA.admin)).firestore(),
    (await contextFor(fixtures.tenantA.vendedor)).firestore(),
    (await contextFor(fixtures.tenantB.admin)).firestore(),
    (await contextFor(fixtures.anonimo)).firestore(),
  ];
  for (const db of clients) {
    for (const path of [contactPath, challengePath, challengeLimitPath, eventPath, versionPath, designationPath, designationEventPath, annexPath, annexVersionPath]) {
      await expectDenied(db.doc(path).get());
      await expectDenied(db.doc(path).set({ empresaId: suffix, altered: true }));
      await expectDenied(db.doc(path).delete());
    }
    await expectDenied(db.collection("saas_export_contact_authorities").get());
    await expectDenied(db.collection("saas_export_contact_designations").get());
  }
});

test("ADR-SAAS-116: declaración, versiones y comandos del anexo son privados para cualquier cliente", async () => {
  await clearRulesData();
  const suffix = randomUUID();
  const declaration = `saas_legal_tenant_annex_declarations/${suffix}`;
  const version = `${declaration}/versions/v000001`;
  const command = `saas_legal_tenant_annex_commands/${suffix}`;
  await seedDocument(declaration, { empresaId: suffix, revision: 1, estado: "PENDIENTE_VERIFICACION" });
  await seedDocument(version, { empresaId: suffix, revision: 1, schemaVersion: 1 });
  await seedDocument(command, { empresaId: suffix, fingerprint: "synthetic" });
  const clients = [
    (await contextFor(fixtures.tenantA.admin)).firestore(),
    (await contextFor(fixtures.tenantA.vendedor)).firestore(),
    (await contextFor(fixtures.tenantB.admin)).firestore(),
    (await contextFor(fixtures.anonimo)).firestore(),
  ];
  for (const client of clients) {
    for (const path of [declaration, version, command]) {
      await expectDenied(client.doc(path).get());
      await expectDenied(client.doc(path).set({ empresaId: suffix, altered: true }));
      await expectDenied(client.doc(path).delete());
    }
    await expectDenied(client.collection("saas_legal_tenant_annex_declarations").get());
    await expectDenied(client.collection("saas_legal_tenant_annex_commands").get());
  }
});

test("ADR-SAAS-102: el expediente y el indicador quedan bajo autoridad de servidor", async () => {
  await clearRulesData();
  const suffix = randomUUID();
  const path = `privacidad_reclamos/${suffix}`;
  const inquiryPath = `privacidad_consultas/${suffix}`;
  const customer = `clientes/${suffix}`;
  const privateAnnotation = `${customer}/anotaciones_privacidad/case-${suffix}`;
  await seedDocument(path, { empresaId: "empresa-a", motivo: "Sintético" });
  await seedDocument(inquiryPath, { empresaId: "empresa-a", estado: "ABIERTA" });
  await seedDocument(`${inquiryPath}/reasignaciones/evento`, { origenUid: "synthetic" });
  await seedDocument(customer, { empresaId: "empresa-a", reclamosPrivacidadAbiertos: 1 });
  await seedDocument(privateAnnotation, { empresaId: "empresa-a", clienteId: suffix, motivo: "Motivo privado sintético" });
  const admin = (await contextFor(fixtures.tenantA.admin)).firestore();
  const seller = (await contextFor(fixtures.tenantA.vendedor)).firestore();
  const otherTenant = (await contextFor(fixtures.tenantB.admin)).firestore();
  const anonymous = (await contextFor(fixtures.anonimo)).firestore();
  for (const db of [admin, seller, otherTenant, anonymous]) {
    await expectDenied(db.doc(path).get());
    await expectDenied(db.doc(path).update({ motivo: "alterado" }));
    await expectDenied(db.doc(inquiryPath).get());
    await expectDenied(db.doc(inquiryPath).set({ empresaId: "empresa-a" }));
    await expectDenied(db.doc(inquiryPath).delete());
    await expectDenied(db.collection("privacidad_consultas").get());
    await expectDenied(db.doc(`${inquiryPath}/reasignaciones/evento`).get());
    await expectDenied(db.doc(`${inquiryPath}/reasignaciones/evento`).delete());
  }
  await admin.doc(customer).update({ nombre: "Corrección sintética" });
  await expectDenied(admin.doc(customer).update({ reclamosPrivacidadAbiertos: 0 }));
  await expectDenied(admin.doc(customer).delete());
  await expectDenied(admin.doc(privateAnnotation).get());
  await expectDenied(admin.doc(privateAnnotation).set({ motivo: "Intento de escritura" }));
  await expectDenied(admin.doc(`clientes/nuevo-${suffix}`).set({
    empresaId: "empresa-a", reclamosPrivacidadAbiertos: 1,
  }));
});

test("ADR-SAAS-119: el control de transición es privado frente a clientes", async () => {
  await clearRulesData();
  const path = "controles_release_privacidad/plazo_reclamos";
  await seedDocument(path, { modo: "PAUSADO" });
  await seedDocument(`${path}/transiciones/fixture`, { modo: "PAUSADO" });
  for (const fixture of [fixtures.tenantA.admin, fixtures.tenantA.vendedor, fixtures.tenantB.admin, fixtures.anonimo]) {
    const db = (await contextFor(fixture)).firestore();
    await expectDenied(db.doc(path).get());
    await expectDenied(db.doc(path).set({ modo: "INICIAL" }));
    await expectDenied(db.doc(path).delete());
    await expectDenied(db.doc(`${path}/transiciones/fixture`).get());
    await expectDenied(db.doc(`${path}/transiciones/fixture`).set({ modo: "INICIAL" }));
    await expectDenied(db.collection("controles_release_privacidad").get());
  }
});

test("ADR-SAAS-114: la recepción pública, sus actuaciones y las cuotas son privadas frente a clientes", async () => {
  await clearRulesData();
  const suffix = randomUUID();
  const entry = `privacidad_entradas_publicas/${suffix}`;
  const action = `${entry}/actuaciones/${suffix}`;
  const quota = `privacidad_entrada_cuotas/${suffix}`;
  await seedDocument(entry, { folio: `DPS-${suffix.replace(/-/g, "").toUpperCase()}`, estado: "RECIBIDA_PENDIENTE_VERIFICACION" });
  await seedDocument(action, { accion: "ASIGNAR", actorUid: "sintetico" });
  await seedDocument(quota, { count: 1, expiresAt: new Date(Date.now() + 60_000) });
  const clients = [
    (await contextFor(fixtures.tenantA.admin)).firestore(),
    (await contextFor(fixtures.tenantA.vendedor)).firestore(),
    (await contextFor(fixtures.tenantB.admin)).firestore(),
    (await contextFor(fixtures.anonimo)).firestore(),
  ];
  for (const db of clients) {
    for (const path of [entry, action, quota]) {
      await expectDenied(db.doc(path).get());
      await expectDenied(db.doc(path).set({ altered: true }));
      await expectDenied(db.doc(path).delete());
    }
    await expectDenied(db.collection("privacidad_entradas_publicas").get());
    await expectDenied(db.collection("privacidad_entrada_cuotas").get());
  }
});
