import assert from "node:assert/strict";
import test from "node:test";
import { HttpsError } from "firebase-functions/v2/https";
import { BUNDLE_LEGAL_ACTUAL, type BundleLegal } from "../../functions/src/legal/catalog";
import { readinessComercial } from "../../lib/suscripciones/contrato";
import { fechasComercialesVigentes, transicionarExigibilidadLegal } from "../../functions/src/legal/release-control";
import { puedeGobernarPlazosEnEntorno } from "../../functions/src/legal/claim-release-control";

type RecordData = Record<string, any>;

function memoryFirestore(seed: Record<string, RecordData> = {}) {
  const records = new Map(Object.entries(seed));
  const reference = (path: string): any => ({
    path,
    get: async () => snap(records.get(path)),
    collection: (name: string) => ({ doc: (id: string) => reference(`${path}/${name}/${id}`) }),
  });
  const db: any = {
    collection: (name: string) => ({ doc: (id: string) => reference(`${name}/${id}`) }),
    runTransaction: async (work: (tx: any) => Promise<unknown>) => {
      const pending: Array<{ path: string; kind: "create" | "update"; data: RecordData }> = [];
      const result = await work({
        get: async (ref: { path: string }) => snap(records.get(ref.path)),
        create: (ref: { path: string }, data: RecordData) => pending.push({ path: ref.path, kind: "create", data }),
        update: (ref: { path: string }, data: RecordData) => pending.push({ path: ref.path, kind: "update", data }),
      });
      for (const write of pending) {
        if (write.kind === "create") {
          if (records.has(write.path)) throw new Error("ALREADY_EXISTS");
          records.set(write.path, write.data);
        } else {
          const current = records.get(write.path);
          if (!current) throw new Error("NOT_FOUND");
          records.set(write.path, { ...current, ...write.data });
        }
      }
      return result;
    },
  };
  return { db, records };
}

function snap(data?: RecordData) {
  return { exists: data !== undefined, data: () => data };
}

const operator = {
  schemaVersion: 1,
  uid: "operator-legal",
  estado: "ACTIVO",
  facultades: ["LEGAL_RELEASE_GOBERNAR"],
  versionAutorizacion: 3,
};
const token = { saas: { operador: true, versionAutorizacion: 3, facultades: ["LEGAL_RELEASE_GOBERNAR"] } };
const DRAFT_BUNDLE: BundleLegal = {
  ...BUNDLE_LEGAL_ACTUAL,
  estado: "PREPARACION",
  documentos: BUNDLE_LEGAL_ACTUAL.documentos.map((doc) => ({ ...doc, estado: "BORRADOR" })),
};
const company = { empresaId: "distribuidora-las-jimenez", estado: "trial" };

test("el cambio de modo de reclamos solo se permite en staging o Emulator sintético local", () => {
  assert.equal(puedeGobernarPlazosEnEntorno("micafe-pos-staging", undefined), true);
  assert.equal(puedeGobernarPlazosEnEntorno("demo-legal-acceptance", "127.0.0.1:8085"), true);
  assert.equal(puedeGobernarPlazosEnEntorno("demo-legal-acceptance", "firestore.googleapis.com"), false);
  assert.equal(puedeGobernarPlazosEnEntorno("micafe-pos", undefined), false);
  assert.equal(puedeGobernarPlazosEnEntorno(undefined, "127.0.0.1:8085"), false);
});

function command(destino: string, expectedRevision = 0) {
  const suffix = `cmd-${destino.toLowerCase()}-${expectedRevision}`;
  return {
    commandId: suffix,
    idempotencyKey: `idem-${suffix}`,
    correlationId: `corr-${suffix}`,
    causationId: null,
    motivoCodigo: `LEGAL_RELEASE_${destino}`,
    empresaId: "distribuidora-las-jimenez",
    destino,
    expectedRevision,
  };
}

test("el fin comercial es exclusivo y coincide con readinessComercial", () => {
  const now = new Date("2026-11-30T17:00:00.000Z");
  const trial = { empresaId: "tenant", planId: "plan", planVersion: 1, estado: "trialing" as const,
    trialInicio: "2026-11-01", trialFin: "2026-11-30", revision: 1, schemaVersion: 1 as const };
  assert.equal(fechasComercialesVigentes({ estado: "trialing", trialFin: "2026-11-30", contratoFin: "2026-11-30", now }), false);
  assert.equal(readinessComercial(trial, "2026-11-30"), false);
  assert.equal(fechasComercialesVigentes({ estado: "trialing", trialFin: "2026-12-01", contratoFin: "2026-12-01", now }), true);
  assert.equal(fechasComercialesVigentes({ estado: "active", periodoFin: "2026-11-30", contratoFin: "2026-12-01", now }), false);
  assert.equal(readinessComercial({ ...trial, estado: "active", periodoInicio: "2026-11-01", periodoFin: "2026-11-30" }, "2026-11-30"), false);
  assert.equal(fechasComercialesVigentes({ estado: "active", contratoFin: "2026-12-01", now }), true);
});

function authorizedFixture() {
  return memoryFirestore({
    "saas_operadores/operator-legal": operator,
    "empresas/distribuidora-las-jimenez": company,
  });
}

test("el operador con facultad inicia preparación idempotente y deja control y auditoría", async () => {
  const { db, records } = authorizedFixture();
  const input = command("PREPARACION");
  const first = await transicionarExigibilidadLegal(db, "operator-legal", token, input);
  const replay = await transicionarExigibilidadLegal(db, "operator-legal", token, input);

  assert.equal(first.estado, "PREPARACION");
  assert.equal(first.revision, 1);
  assert.equal(first.idempotente, false);
  assert.equal(replay.idempotente, true);
  assert.equal(replay.revision, 1);
  assert.equal(records.get("saas_legal_release_controls/distribuidora-las-jimenez")?.estado, "PREPARACION");
  assert.equal(records.get(`saas_comandos/legal_release_cmd_${input.commandId}`)?.fingerprint.length, 64);
  assert.equal(records.has(`saas_auditoria/${first.obligacionId}`), false);
  assert.ok([...records.keys()].some(path => path.startsWith("saas_auditoria/")));
});

test("rechaza operadores sin la facultad dedicada y tenants fuera del ADR", async () => {
  const denied = authorizedFixture();
  denied.records.set("saas_operadores/operator-legal", { ...operator, facultades: ["PLATAFORMA_CONSULTAR"] });
  await assert.rejects(
    transicionarExigibilidadLegal(denied.db, "operator-legal", token, command("PREPARACION")),
    (error: unknown) => error instanceof HttpsError && error.code === "permission-denied",
  );
  assert.equal(denied.records.has("saas_legal_release_controls/distribuidora-las-jimenez"), false);

  const outOfScope = authorizedFixture();
  await assert.rejects(
    transicionarExigibilidadLegal(outOfScope.db, "operator-legal", token, { ...command("PREPARACION"), empresaId: "otro-tenant" }),
    (error: unknown) => error instanceof HttpsError && error.code === "permission-denied",
  );
  assert.equal(outOfScope.records.has("saas_legal_release_controls/otro-tenant"), false);
});

test("el servidor rechaza EXIGIBLE cuando el bundle inyectado sigue en preparación", async () => {
  const { db, records } = authorizedFixture();
  const prep = await transicionarExigibilidadLegal(db, "operator-legal", token, command("PREPARACION"));
  await assert.rejects(
    transicionarExigibilidadLegal(db, "operator-legal", token, command("EXIGIBLE", prep.revision), { bundle: DRAFT_BUNDLE }),
    (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition" && error.message === "LEGAL_BUNDLE_NOT_PUBLISHED",
  );
  const control = records.get("saas_legal_release_controls/distribuidora-las-jimenez");
  assert.equal(control.estado, "PREPARACION");
  assert.equal(control.revision, prep.revision);
});

test("el release estándar puede prepararse sin capturar ficha ni identidad del tenant", async () => {
  const standardBundle: BundleLegal = {
    ...BUNDLE_LEGAL_ACTUAL,
    id: "dusema-pos-2026-12-v0.19",
    estado: "EXIGIBLE",
    anexoModo: "ESTANDAR",
    documentos: BUNDLE_LEGAL_ACTUAL.documentos.map((document) => ({
      ...document,
      version: "0.19",
      sha256: {
        terminos: "b069fba726e6d69920d9732044136669a6bcac91b0108d5d3bc57d347a5097e0",
        "politica-tratamiento": "fa91d3ca331419469803985a130c867f668b604ceb5cdaf3e4a097a7b1cf33f9",
        "aviso-autorizacion": "d0ed5e03813d49a75117e5bed9db04f26106536580a83fe526990d64df84e3a1",
        "anexo-tratamiento": "63c2b8ee0a4a4883d7c4652f766f1264fbfc81ecc59e7fcabedba83ff79dae0e",
      }[document.id],
      estado: "PUBLICADO",
    })),
  };
  const { db, records } = authorizedFixture();
  const prep = await transicionarExigibilidadLegal(db, "operator-legal", token, command("PREPARACION"));
  records.set("suscripciones/distribuidora-las-jimenez", {
    empresaId: "distribuidora-las-jimenez", revision: 1, estado: "trialing", trialFin: "2027-11-07",
    snapshotContrato: {
      schemaVersion: 1, planId: "mvp_comercial", planVersion: 2, codigoPlan: "MVP_COMERCIAL",
      periodicidad: "ANUAL", precio: { importe: 1800000, moneda: "COP" }, capacidades: ["sell", "inventory"],
      limites: {}, sedeConceptual: { cantidad: 1 }, fiscalidad: null,
      vigencia: { inicio: "2026-11-07", fin: "2027-11-07" },
    },
  });

  const active = await transicionarExigibilidadLegal(db, "operator-legal", token, command("EXIGIBLE", prep.revision), {
    bundle: standardBundle,
    now: () => new Date("2026-12-10T17:00:00.000Z"),
  });
  const release = records.get("saas_legal_release_controls/distribuidora-las-jimenez");
  assert.equal(active.estado, "EXIGIBLE");
  assert.equal(release.bundleId, standardBundle.id);
  assert.equal(release.fuentesAnexoTenant.modo, "ESTANDAR");
  assert.equal(release.fuentesAnexoTenant.documento.version, "0.19");
  assert.equal(release.revisionAnexoTenant, null);
  assert.equal(release.revisionAutoridadContacto, null);
  assert.equal(release.revisionDesignacionContacto, null);
  assert.equal(release.aceptacion, null);
  assert.equal("perfil" in release.fuentesAnexoTenant, false);
  assert.equal("instrucciones" in release.fuentesAnexoTenant, false);
  assert.equal(records.has("saas_legal_tenant_annexes/distribuidora-las-jimenez"), false);
  assert.equal(records.has("saas_export_contact_authorities/distribuidora-las-jimenez"), false);
});

test("la transición exige revisión esperada antes de modificar el release", async () => {
  const { db, records } = authorizedFixture();
  await transicionarExigibilidadLegal(db, "operator-legal", token, command("PREPARACION"));
  await assert.rejects(
    transicionarExigibilidadLegal(db, "operator-legal", token, command("EXIGIBLE", 0)),
    (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition" && error.message === "LEGAL_RELEASE_REVISION_CONFLICT",
  );
  assert.equal(records.get("saas_legal_release_controls/distribuidora-las-jimenez")?.revision, 1);
});
