import assert from "node:assert/strict";
import { randomUUID } from "node:crypto";
import { after, test } from "node:test";
import { getApps, initializeApp, deleteApp } from "firebase-admin/app";
import { getFirestore, type Firestore } from "firebase-admin/firestore";
import { HttpsError, type CallableRequest } from "firebase-functions/v2/https";
import { resolverModulosInicialesDelPlan } from "../configuracion/capacidades-plan";
import { consultarOfertaComercialTenantSaas, ejecutarComandoComercialSaas } from "./commercial-callable";
import { listarRecursosPlataforma } from "./queries";

const TEST_PROJECT_ID = "demo-e2-2-commercial-callable";
const APPROVED_TENANT_ID = "distribuidora-las-jimenez";
const APPROVED_OFFER_ID = "oferta-distribuidora-jimenez-2026";
const APPROVAL_CODE = "GATE_I_OFFER_1";
const APPROVAL_REFERENCE = "G-SAAS-02-PO-OFFER-DISTRIBUIDORA-LAS-JIMENEZ-2026-10-06";
const emulatorHost = process.env.FIRESTORE_EMULATOR_HOST;
const hasEmulator = emulatorHost !== undefined && /^(127\.0\.0\.1|localhost):\d+$/.test(emulatorHost);

if (emulatorHost !== undefined && !hasEmulator) {
  throw new Error("Commercial callable Emulator tests require a loopback Firestore Emulator.");
}
if (hasEmulator && process.env.GOOGLE_APPLICATION_CREDENTIALS) {
  throw new Error("Commercial callable Emulator tests reject application credentials.");
}

const existingDefaultApp = getApps().find(app => app.name === "[DEFAULT]");
const app = hasEmulator
  ? existingDefaultApp ?? initializeApp({ projectId: TEST_PROJECT_ID })
  : undefined;
if (app && app.options.projectId !== TEST_PROJECT_ID) {
  throw new Error("Commercial callable Emulator tests require the dedicated demo project ID.");
}
const db = app ? getFirestore(app) : undefined;

// The callable permits only staging/production runtime IDs. Firestore remains
// bound to the explicit demo project above and the loopback Emulator host.
const originalRuntimeProject = process.env.GCLOUD_PROJECT;
if (hasEmulator) process.env.GCLOUD_PROJECT = "micafe-pos-staging";
if (app) {
  after(async () => {
    if (originalRuntimeProject === undefined) delete process.env.GCLOUD_PROJECT;
    else process.env.GCLOUD_PROJECT = originalRuntimeProject;
    await deleteApp(app);
  });
}

type CallableUnderTest = {
  run(request: CallableRequest<unknown>): Promise<unknown>;
};

const callable = consultarOfertaComercialTenantSaas as unknown as CallableUnderTest;
const commandCallable = ejecutarComandoComercialSaas as unknown as CallableUnderTest;

function request(data: unknown, auth?: CallableRequest<unknown>["auth"]): CallableRequest<unknown> {
  return { data, auth: auth ?? null } as CallableRequest<unknown>;
}

function operatorAuth(
  uid: string,
  faculties: string[],
  versionAutorizacion = 1,
): NonNullable<CallableRequest<unknown>["auth"]> {
  return {
    uid,
    token: {
      saas: { operador: true, versionAutorizacion, facultades: faculties },
    } as never,
  };
}

async function seedOperator(
  database: Firestore,
  uid: string,
  faculties: string[],
  overrides: { uid?: string; estado?: "ACTIVO" | "SUSPENDIDO" | "REVOCADO"; versionAutorizacion?: number } = {},
): Promise<void> {
  await database.collection("saas_operadores").doc(uid).set({
    schemaVersion: 1,
    uid,
    estado: "ACTIVO",
    facultades: faculties,
    versionAutorizacion: 1,
    ...overrides,
  });
}

function requireEmulator(database: Firestore | undefined): asserts database is Firestore {
  assert.ok(hasEmulator && database, "Firestore Emulator must run on a loopback host");
}

async function expectDeniedWithAudit(
  database: Firestore,
  uid: string,
  auth: NonNullable<CallableRequest<unknown>["auth"]>,
  expected: { code: string; message: string; auditType: string },
): Promise<void> {
  await assert.rejects(
    callable.run(request({ codigoAprobacion: APPROVAL_CODE }, auth)),
    (error: unknown) => error instanceof HttpsError
      && error.code === expected.code
      && error.message === expected.message,
  );

  const evidence = await database.collection("saas_auditoria").where("actor.uid", "==", uid).get();
  assert.equal(evidence.size, 1);
  assert.equal(evidence.docs[0].data().tipo, expected.auditType);
  assert.equal(evidence.docs[0].data().resultado, "DENEGADO");
}

test("consultar oferta callable rechaza solicitudes no autenticadas", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);

  await assert.rejects(
    callable.run(request({ codigoAprobacion: APPROVAL_CODE })),
    (error: unknown) => error instanceof HttpsError && error.code === "unauthenticated",
  );
});

test("consultar oferta callable exige COMERCIAL_GOBERNAR y audita la denegación", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `commercial-reader-denied-${randomUUID()}`;
  await seedOperator(db, uid, ["PLATAFORMA_CONSULTAR"]);

  await assert.rejects(
    callable.run(request({ codigoAprobacion: APPROVAL_CODE }, operatorAuth(uid, ["PLATAFORMA_CONSULTAR"]))),
    (error: unknown) => error instanceof HttpsError
      && error.code === "permission-denied"
      && error.message === "PLATFORM_ACCESS_DENIED",
  );

  const evidence = await db.collection("saas_auditoria").where("actor.uid", "==", uid).get();
  assert.equal(evidence.size, 1);
  assert.equal(evidence.docs[0].data().tipo, "FACULTAD_AUSENTE");
  assert.equal(evidence.docs[0].data().resultado, "DENEGADO");
});

test("consultar oferta callable deniega y audita un operador sin registro canónico", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `commercial-reader-missing-operator-${randomUUID()}`;

  await expectDeniedWithAudit(db, uid, operatorAuth(uid, ["COMERCIAL_GOBERNAR"]), {
    code: "permission-denied",
    message: "PLATFORM_ACCESS_DENIED",
    auditType: "AUTORIZACION_DENEGADA",
  });
});

test("consultar oferta callable deniega y audita un operador suspendido", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `commercial-reader-suspended-operator-${randomUUID()}`;
  await seedOperator(db, uid, ["COMERCIAL_GOBERNAR"], { estado: "SUSPENDIDO" });

  await expectDeniedWithAudit(db, uid, operatorAuth(uid, ["COMERCIAL_GOBERNAR"]), {
    code: "permission-denied",
    message: "PLATFORM_ACCESS_DENIED",
    auditType: "OPERADOR_INACTIVO",
  });
});

test("consultar oferta callable deniega y audita el UID canónico divergente", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `commercial-reader-uid-mismatch-${randomUUID()}`;
  await seedOperator(db, uid, ["COMERCIAL_GOBERNAR"], { uid: "different-canonical-operator" });

  await expectDeniedWithAudit(db, uid, operatorAuth(uid, ["COMERCIAL_GOBERNAR"]), {
    code: "permission-denied",
    message: "PLATFORM_ACCESS_DENIED",
    auditType: "OPERADOR_INACTIVO",
  });
});

test("consultar oferta callable deniega y audita un contexto de plataforma obsoleto", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `commercial-reader-stale-context-${randomUUID()}`;
  await seedOperator(db, uid, ["COMERCIAL_GOBERNAR"], { versionAutorizacion: 2 });

  await expectDeniedWithAudit(db, uid, operatorAuth(uid, ["COMERCIAL_GOBERNAR"], 1), {
    code: "failed-precondition",
    message: "PLATFORM_CONTEXT_STALE",
    auditType: "CONTEXTO_PLATAFORMA_OBSOLETO",
  });
});

test("consultar oferta callable rechaza código ausente, vacío y de tipo incorrecto", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `commercial-reader-invalid-${randomUUID()}`;
  const auth = operatorAuth(uid, ["COMERCIAL_GOBERNAR"]);
  await seedOperator(db, uid, ["COMERCIAL_GOBERNAR"]);

  for (const data of [
    null,
    [],
    {},
    { codigoAprobacion: null },
    { codigoAprobacion: 42 },
    { codigoAprobacion: "" },
    { codigoAprobacion: "GATE_I_OFFER_1", empresaId: "tenant-ajeno" },
    { codigoAprobacion: "GATE_I_OFFER_1", ofertaId: "oferta-ajena" },
    { codigoAprobacion: "GATE_I_ÓFFER_1" },
    { codigoAprobacion: "A".repeat(65) },
  ]) {
    await assert.rejects(
      callable.run(request(data, auth)),
      (error: unknown) => error instanceof HttpsError && error.code === "invalid-argument",
    );
  }
});

test("consultar oferta callable admite códigos ASCII de hasta 64 caracteres", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `commercial-reader-max-code-${randomUUID()}`;
  await seedOperator(db, uid, ["COMERCIAL_GOBERNAR"]);

  await assert.rejects(
    callable.run(request({ codigoAprobacion: "A".repeat(64) }, operatorAuth(uid, ["COMERCIAL_GOBERNAR"]))),
    (error: unknown) => error instanceof HttpsError
      && error.code === "failed-precondition"
      && error.message === "OFERTA_COMERCIAL_APROBACION_NOT_FOUND",
  );
});

test("consultar oferta callable devuelve solo la oferta autorizada, aísla tenant vecino y no muta estado comercial", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `commercial-reader-allowed-${randomUUID()}`;
  const auth = operatorAuth(uid, ["COMERCIAL_GOBERNAR"]);
  await seedOperator(db, uid, ["COMERCIAL_GOBERNAR"]);

  const controlRef = db.collection("ofertas_comerciales_tenant").doc(APPROVED_TENANT_ID);
  const offerRef = controlRef.collection("ofertas").doc(APPROVED_OFFER_ID);
  const neighborTenantId = `commercial-neighbor-${randomUUID()}`;
  const neighborOfferId = `neighbor-offer-${randomUUID()}`;
  const neighborControlRef = db.collection("ofertas_comerciales_tenant").doc(neighborTenantId);
  const neighborOfferRef = neighborControlRef.collection("ofertas").doc(neighborOfferId);
  const control = { empresaId: APPROVED_TENANT_ID, ofertaActivaId: APPROVED_OFFER_ID, revision: 3 };
  const offer = {
    schemaVersion: 1,
    ofertaId: APPROVED_OFFER_ID,
    empresaIdObjetivo: APPROVED_TENANT_ID,
    planIdBase: "mvp_comercial",
    planVersionBase: 2,
    periodicidad: "ANUAL",
    precioAcordado: { importe: 1_600_000, moneda: "COP" },
    estado: "APROBADA",
    iniciaEn: "2026-10-16",
    expiraEn: null,
    motivoCodigo: "PRECIO_ESPECIAL_ANUAL",
    referenciaAprobacion: APPROVAL_REFERENCE,
    revision: 2,
    credentialSentinel: "must-not-leak",
  };
  const neighborControl = {
    empresaId: neighborTenantId,
    ofertaActivaId: neighborOfferId,
    revision: 99,
    credentialSentinel: "neighbor-control-must-not-leak",
  };
  const neighborOffer = {
    ...offer,
    ofertaId: neighborOfferId,
    empresaIdObjetivo: neighborTenantId,
    credentialSentinel: "neighbor-offer-must-not-leak",
  };
  await Promise.all([
    controlRef.set(control),
    offerRef.set(offer),
    neighborControlRef.set(neighborControl),
    neighborOfferRef.set(neighborOffer),
  ]);
  const controlBefore = (await controlRef.get()).data();
  const offerBefore = (await offerRef.get()).data();
  const neighborControlBefore = (await neighborControlRef.get()).data();
  const neighborOfferBefore = (await neighborOfferRef.get()).data();

  const result = await callable.run(request({ codigoAprobacion: APPROVAL_CODE }, auth)) as {
    autorizacion: { empresaIdObjetivo: string };
    oferta: { empresaIdObjetivo: string } | null;
  };

  assert.equal(result.autorizacion.empresaIdObjetivo, APPROVED_TENANT_ID);
  assert.equal(result.oferta?.empresaIdObjetivo, APPROVED_TENANT_ID);
  assert.equal(JSON.stringify(result).includes("must-not-leak"), false);
  assert.equal(JSON.stringify(result).includes(neighborTenantId), false);
  assert.equal(JSON.stringify(result).includes("neighbor-control-must-not-leak"), false);
  assert.equal(JSON.stringify(result).includes("neighbor-offer-must-not-leak"), false);
  assert.deepEqual((await controlRef.get()).data(), controlBefore);
  assert.deepEqual((await offerRef.get()).data(), offerBefore);
  assert.deepEqual((await neighborControlRef.get()).data(), neighborControlBefore);
  assert.deepEqual((await neighborOfferRef.get()).data(), neighborOfferBefore);
  assert.equal((await db.collection("saas_auditoria").where("actor.uid", "==", uid).get()).size, 0);
  assert.equal((await db.collection("saas_auditoria_obligaciones").where("evidencia.actor.uid", "==", uid).get()).size, 0);
});

test("consultar oferta callable no revela códigos de aprobación desconocidos", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `commercial-reader-unknown-${randomUUID()}`;
  await seedOperator(db, uid, ["COMERCIAL_GOBERNAR"]);

  await assert.rejects(
    callable.run(request({ codigoAprobacion: "GATE_I_OFFER_2" }, operatorAuth(uid, ["COMERCIAL_GOBERNAR"]))),
    (error: unknown) => error instanceof HttpsError
      && error.code === "failed-precondition"
      && error.message === "OFERTA_COMERCIAL_APROBACION_NOT_FOUND",
  );
});

test("conciliación anual Diana usa la fecha efectiva aprobada, conserva el Trial y es idempotente", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `diana-paid-operator-${randomUUID()}`;
  const auth = operatorAuth(uid, ["COMERCIAL_GOBERNAR"]);
  await seedOperator(db, uid, ["COMERCIAL_GOBERNAR"]);

  const companyRef = db.collection("empresas").doc(APPROVED_TENANT_ID);
  const subscriptionRef = db.collection("suscripciones").doc(APPROVED_TENANT_ID);
  const offerControlRef = db.collection("ofertas_comerciales_tenant").doc(APPROVED_TENANT_ID);
  const offerRef = offerControlRef.collection("ofertas").doc(APPROVED_OFFER_ID);
  const planRef = db.collection("planes").doc("mvp_comercial").collection("versiones").doc("2");

  await Promise.all([
    db.recursiveDelete(subscriptionRef),
    db.recursiveDelete(offerControlRef),
    companyRef.delete(),
  ]);
  const oldPayments = await db.collection("pagos_saas").where("empresaId", "==", APPROVED_TENANT_ID).get();
  await Promise.all(oldPayments.docs.map((doc) => doc.ref.delete()));

  const capacidades = ["sell", "inventory", "purchases", "clientes", "finanzas", "reservas", "waste", "shifts", "cuentas_cobro"];
  const snapshotContrato = {
    schemaVersion: 2,
    planId: "mvp_comercial",
    planVersion: 2,
    codigoPlan: "MVP_COMERCIAL",
    periodicidad: "ANUAL",
    precio: { importe: 1_600_000, moneda: "COP" },
    capacidades,
    limites: {},
    sedeConceptual: { cantidad: 1 },
    fiscalidad: null,
    vigencia: { inicio: "2026-10-25", fin: "2026-11-09" },
    trialDias: 15,
    ofertaComercialId: APPROVED_OFFER_ID,
    referenciaAceptacionCliente: "G-SAAS-02-DIANA-TRIAL-15-DIAS-ACEPTADO-2026-10-23",
  };
  const commandId = `cmd_diana_${randomUUID().replaceAll("-", "")}`;
  const envelope = {
    commandId,
    idempotencyKey: `idem_diana_${randomUUID().replaceAll("-", "")}`,
    correlationId: `corr_diana_${randomUUID().replaceAll("-", "")}`,
    causationId: `cause_diana_${randomUUID().replaceAll("-", "")}`,
    expectedRevision: 1,
    motivoCodigo: "PAGO_ANUAL_DJ_2026_11_07",
    empresaId: APPROVED_TENANT_ID,
  };
  await Promise.all([
    companyRef.set({ empresaId: APPROVED_TENANT_ID, estado: "trial", revision: 1 }),
    subscriptionRef.set({
      empresaId: APPROVED_TENANT_ID,
      planId: "mvp_comercial",
      planVersion: 2,
      estado: "trialing",
      trialInicio: "2026-10-25",
      trialFin: "2026-11-09",
      snapshotContrato,
      revision: 1,
      schemaVersion: 1,
      creadaEn: new Date("2026-10-25T00:00:00.000Z"),
    }),
    offerRef.set({
      schemaVersion: 2,
      ofertaId: APPROVED_OFFER_ID,
      empresaIdObjetivo: APPROVED_TENANT_ID,
      planIdBase: "mvp_comercial",
      planVersionBase: 2,
      periodicidad: "ANUAL",
      precioAcordado: { importe: 1_600_000, moneda: "COP" },
      estado: "CONSUMIDA",
      iniciaEn: "2026-10-16",
      expiraEn: null,
      motivoCodigo: "PRECIO_ESPECIAL_ANUAL",
      referenciaAprobacion: APPROVAL_REFERENCE,
      trialDias: 15,
      referenciaAceptacionCliente: "G-SAAS-02-DIANA-TRIAL-15-DIAS-ACEPTADO-2026-10-23",
      trialInicio: "2026-10-25",
      trialFin: "2026-11-09",
      consumidaPor: { empresaId: APPROVED_TENANT_ID, provisionamientoId: "synthetic-provisioning" },
      revision: 3,
    }),
    planRef.set({
      planId: "mvp_comercial",
      planVersion: 2,
      codigo: "MVP_COMERCIAL",
      estado: "PUBLICADA",
      periodicidad: "ANUAL",
      precio: { importe: 1_800_000, moneda: "COP" },
      capacidades,
      limites: {},
      grandfathered: false,
      revision: 2,
      schemaVersion: 1,
    }),
  ]);

  const intento = (overrides: Record<string, unknown> = {}) => ({
    ...envelope,
    commandId: `cmd_diana_preflight_${randomUUID().replaceAll("-", "")}`,
    idempotencyKey: `idem_diana_preflight_${randomUUID().replaceAll("-", "")}`,
    correlationId: `corr_diana_preflight_${randomUUID().replaceAll("-", "")}`,
    causationId: `cause_diana_preflight_${randomUUID().replaceAll("-", "")}`,
    ...overrides,
  });
  const conciliar = (entrada: Record<string, unknown>) => commandCallable.run(request({
    tipo: "ConciliarPagoAnualDiana",
    entrada,
  }, auth));
  const fallaCerrado = async (entrada: Record<string, unknown>, codigo: string) => {
    await assert.rejects(
      conciliar(entrada),
      (error: unknown) => error instanceof HttpsError
        && error.code === "failed-precondition"
        && error.message === codigo,
    );
  };

  await fallaCerrado(intento({ empresaId: "otro-tenant" }), "CONCILIACION_DIANA_TENANT_INVALIDA");
  await fallaCerrado(intento({ expectedRevision: 2 }), "SUSCRIPCION_REVISION_CONFLICT");
  assert.equal((await companyRef.get()).get("estado"), "trial");
  assert.equal((await db.collection("pagos_saas").where("empresaId", "==", APPROVED_TENANT_ID).get()).size, 0);

  await subscriptionRef.update({ snapshotContrato: { ...snapshotContrato, precio: { importe: 1_800_000, moneda: "COP" } } });
  await fallaCerrado(intento(), "SNAPSHOT_OFERTA_DIANA_NO_COINCIDE");
  await subscriptionRef.update({ snapshotContrato });

  await planRef.update({ capacidades: ["sell"] });
  await fallaCerrado(intento(), "PLAN_SNAPSHOT_DIANA_NO_COINCIDE");
  await planRef.update({ capacidades });

  const relacionPreviaRef = subscriptionRef.collection("relaciones").doc(`synthetic-existing-${randomUUID()}`);
  await relacionPreviaRef.set({ empresaId: APPROVED_TENANT_ID, estado: "suspended" });
  await fallaCerrado(intento(), "RELACION_CONTRACTUAL_EXISTS");
  assert.equal((await companyRef.get()).get("estado"), "trial");
  await relacionPreviaRef.delete();

  const pagoPrevioRef = db.collection("pagos_saas").doc(`synthetic-existing-${randomUUID()}`);
  await pagoPrevioRef.set({ empresaId: APPROVED_TENANT_ID, importe: 1_600_000 });
  await fallaCerrado(intento(), "PAGO_SAAS_EXISTENTE");
  assert.equal((await companyRef.get()).get("estado"), "trial");
  assert.equal((await subscriptionRef.collection("relaciones").get()).size, 0);
  await pagoPrevioRef.delete();

  const result = await commandCallable.run(request({ tipo: "ConciliarPagoAnualDiana", entrada: envelope }, auth)) as {
    relacionId: string;
    reciboId: string;
    fechaPagoEfectiva: string;
    periodoInicio: string;
    periodoFin: string;
    importe: number;
    idempotente: boolean;
  };
  assert.equal(result.idempotente, false);
  assert.equal(result.fechaPagoEfectiva, "2026-11-07");
  assert.equal(result.periodoInicio, "2026-11-07");
  assert.equal(result.periodoFin, "2027-11-07");
  assert.equal(result.importe, 1_600_000);

  const [company, rootSubscription, relation, receipt, control] = await Promise.all([
    companyRef.get(),
    subscriptionRef.get(),
    subscriptionRef.collection("relaciones").doc(result.relacionId).get(),
    db.collection("pagos_saas").doc(result.reciboId).get(),
    subscriptionRef.collection("relaciones").doc("_vigente").get(),
  ]);
  assert.equal(company.get("estado"), "activa");
  assert.equal(company.get("revision"), 2);
  assert.equal(rootSubscription.get("estado"), "suspended");
  assert.equal(rootSubscription.get("revision"), 2);
  assert.equal(rootSubscription.get("trialInicio"), "2026-10-25");
  assert.equal(rootSubscription.get("trialFin"), "2026-11-09");
  assert.deepEqual(rootSubscription.get("snapshotContrato"), snapshotContrato);
  assert.equal(relation.get("estado"), "active");
  assert.equal(relation.get("periodoInicio"), "2026-11-07");
  assert.equal(relation.get("periodoFin"), "2027-11-07");
  assert.equal(relation.get("snapshotContrato").vigencia.fin, "2026-11-09");
  assert.equal(receipt.get("fechaPagoEfectiva"), "2026-11-07");
  assert.equal(receipt.get("confirmadoPor"), uid);
  assert.equal(receipt.get("importe"), 1_600_000);
  assert.equal(receipt.get("fuenteFechaPagoEfectiva"), "DECLARACION_DEL_RESPONSABLE_SIN_SOPORTE_ADJUNTO");
  assert.equal(control.get("relacionVigenteId"), result.relacionId);
  const proyeccion = await listarRecursosPlataforma(db, "suscripciones", { empresaId: APPROVED_TENANT_ID });
  assert.equal(proyeccion.items[0]?.estado, "active");
  assert.equal(proyeccion.items[0]?.periodoInicio, "2026-11-07");
  assert.equal(proyeccion.items[0]?.periodoFin, "2027-11-07");
  const modulos = await resolverModulosInicialesDelPlan(db, APPROVED_TENANT_ID);
  assert.ok(modulos.includes("sell"));
  assert.ok(modulos.includes("inventory"));
  assert.ok(modulos.includes("cuentas_cobro"));

  const replay = await commandCallable.run(request({ tipo: "ConciliarPagoAnualDiana", entrada: envelope }, auth)) as { idempotente: boolean };
  assert.equal(replay.idempotente, true);
  assert.equal((await db.collection("pagos_saas").where("empresaId", "==", APPROVED_TENANT_ID).get()).size, 1);
  assert.equal((await db.collection("eventos_dominio").where("commandId", "==", commandId).get()).size, 1);
});

test("conciliación anual Diana rechaza un operador sin COMERCIAL_GOBERNAR", {
  skip: !hasEmulator,
}, async () => {
  requireEmulator(db);
  const uid = `diana-paid-reader-${randomUUID()}`;
  await seedOperator(db, uid, ["PLATAFORMA_CONSULTAR"]);
  await assert.rejects(
    commandCallable.run(request({
      tipo: "ConciliarPagoAnualDiana",
      entrada: {
        commandId: `cmd_denied_${randomUUID().replaceAll("-", "")}`,
        idempotencyKey: `idem_denied_${randomUUID().replaceAll("-", "")}`,
        correlationId: `corr_denied_${randomUUID().replaceAll("-", "")}`,
        causationId: `cause_denied_${randomUUID().replaceAll("-", "")}`,
        expectedRevision: 1,
        motivoCodigo: "PAGO_ANUAL_DJ_2026_11_07",
        empresaId: APPROVED_TENANT_ID,
      },
    }, operatorAuth(uid, ["PLATAFORMA_CONSULTAR"]))),
    (error: unknown) => error instanceof HttpsError
      && error.code === "permission-denied"
      && error.message === "PLATFORM_ACCESS_DENIED",
  );
  const evidence = await db.collection("saas_auditoria").where("actor.uid", "==", uid).get();
  assert.equal(evidence.size, 1);
  assert.equal(evidence.docs[0].data().tipo, "FACULTAD_AUSENTE");
  assert.equal((await db.collection("pagos_saas").where("empresaId", "==", APPROVED_TENANT_ID).get()).size, 1);
});
