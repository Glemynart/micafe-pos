import assert from "node:assert/strict";
import test from "node:test";
import { createHash } from "node:crypto";
import { HttpsError } from "firebase-functions/v2/https";
import { aceptarDocumentosLegalesTenant, consultarEstadoLegalTenant } from "../../functions/src/legal/handler";
import { BUNDLE_LEGAL_ACTUAL, type BundleLegal } from "../../functions/src/legal/catalog";
import { hashCondicionesComerciales, proyectarCondiciones, validarContrato } from "../../functions/src/legal/contract-conditions";
import { LEGAL_RELEASE_CONTROL_COLLECTION } from "../../functions/src/legal/enforcement";
import { crearSnapshotAnexoEstandar, crearSnapshotAnexoTenant, sha256SubencargadosRegistry } from "../../functions/src/legal/tenant-annex";

type Stored = Record<string, any>;
const LEGACY_BUNDLE: BundleLegal = {
  id: "dusema-pos-2026-12-v0.18",
  estado: "EXIGIBLE",
  anexoModo: "FICHA_VERIFICADA",
  documentosContractualesRequeridos: ["terminos", "anexo-tratamiento"],
  documentos: [
    { id: "terminos", titulo: "Términos del servicio", version: "0.18", sha256: "e30ddea9e541af3cb21c15a959a0885bf8bcf1e604bb055dc1e62a2ae96074e0", rutaPublica: "/legal/v0.18/terminos-servicio.md", tipo: "CONTRACTUAL", estado: "PUBLICADO" },
    { id: "politica-tratamiento", titulo: "Política de tratamiento", version: "0.18", sha256: "db8efb182873923c4769d0e65c44ad5027e7096b1739e419976414278a6e7572", rutaPublica: "/legal/v0.18/politica-tratamiento.md", tipo: "INFORMATIVO", estado: "PUBLICADO" },
    { id: "aviso-autorizacion", titulo: "Aviso de privacidad", version: "0.18", sha256: "9d9c57a830f5fca0bad7a101ed11f4803131f06ac78fb5c9b36713a9c48c4558", rutaPublica: "/legal/v0.18/aviso-autorizacion.md", tipo: "INFORMATIVO", estado: "PUBLICADO" },
    { id: "anexo-tratamiento", titulo: "Anexo de tratamiento", version: "0.18", sha256: "7364792855bc5593ba7ce960408ffb3a078d1523753c7272e67ffc5e36261487", rutaPublica: "/legal/v0.18/anexo-tratamiento.md", tipo: "CONTRACTUAL", estado: "PUBLICADO" },
  ],
};
const DRAFT_BUNDLE: BundleLegal = {
  ...LEGACY_BUNDLE,
  estado: "PREPARACION",
  documentos: LEGACY_BUNDLE.documentos.map((doc) => ({ ...doc, estado: "BORRADOR" })),
};
const READY_BUNDLE: BundleLegal = {
  ...LEGACY_BUNDLE,
  estado: "EXIGIBLE",
  documentos: LEGACY_BUNDLE.documentos.map((doc) => ({ ...doc, estado: "PUBLICADO" })),
};
const STANDARD_DOCUMENT_HASHES: Record<string, string> = {
  terminos: "ef89f35b6b10309124cd9b4ef13e9ae607f325f7b34210dc556c5315049a052b",
  "politica-tratamiento": "8182f6a6adfd30977f57e62137c5740a8b13a97eb7f5f56b9372db5c53f0b3f6",
  "aviso-autorizacion": "23b3693279af1d2e8c26c6bbc97d3a9e81da335888538d0945b715344e9919a4",
  "anexo-tratamiento": "a386a7dd80951a5677cb5cbbb2622088d1b93b3ceaa4a7f37505d54494005031",
};
const STANDARD_BUNDLE: BundleLegal = {
  ...BUNDLE_LEGAL_ACTUAL,
  id: "dusema-pos-2026-12-v0.19",
  estado: "EXIGIBLE",
  anexoModo: "ESTANDAR",
  documentos: BUNDLE_LEGAL_ACTUAL.documentos.map((doc) => ({
    ...doc,
    version: "0.19",
    sha256: STANDARD_DOCUMENT_HASHES[doc.id],
    rutaPublica: `/legal/v0.19/${doc.id === "terminos" ? "terminos-servicio" : doc.id === "aviso-autorizacion" ? "aviso-autorizacion" : `${doc.id}`}.md`,
    estado: "PUBLICADO",
  })),
};
const SERVER_DATE = new Date("2026-11-23T18:00:00.000Z");
const SNAPSHOT_CONTRATO = {
  schemaVersion: 1,
  planId: "mvp_comercial",
  planVersion: 2,
  codigoPlan: "MVP_COMERCIAL",
  periodicidad: "ANUAL" as const,
  precio: { importe: 1800000, moneda: "COP" },
  capacidades: ["sell", "inventory"],
  limites: {},
  sedeConceptual: { cantidad: 1 as const },
  fiscalidad: null,
  vigencia: { inicio: "2026-11-23", fin: "2027-11-23" },
};
const REFERENCIA_CONTRATO = "suscripcion:r1";
const ANNEX_AUTHORITY = {
  schemaVersion: 1, projectId: "demo-legal-unit", empresaId: "tenant-a", revision: 1, estado: "ACTIVO",
  contacto: { id: "contact-a", version: 1, designacionVersion: 1, canal: "EMAIL_VERIFICADO", designacionRef: "designation:a", pruebaCanalRef: "channel:a", designadoEn: SERVER_DATE.toISOString(), verificadoEn: SERVER_DATE.toISOString(), iniciadoPorUid: "operator-a", verificadoPorUid: "admin-a", metodoVerificacion: "SESION_ADMIN_TENANT" },
};
const ANNEX_RECORD = {
  schemaVersion: 1, empresaId: "tenant-a", revision: 1, declaracionRevision: 1, estado: "VERIFICADO",
  perfil: { referenciaVerificacion: "profile:a", nombreComercial: "Negocio sintético A", tipoPersona: "NATURAL", estado: "VERIFICADO", verificadoEn: SERVER_DATE.toISOString() },
  representante: { referenciaDesignacion: "representative:a", estado: "VERIFICADO", designadoEn: SERVER_DATE.toISOString() },
  capacidades: ["sell", "inventory"],
  instrucciones: {
    referencia: "instruction:a", estado: "CONFIRMADAS", confirmadasPorAdmin: "admin-a", confirmadasEn: SERVER_DATE.toISOString(), titulares: ["CLIENTES"],
    categoriasDatos: ["TRANSACCIONES_COMERCIALES"], finalidades: ["OPERAR_EL_POS"],
    instruccionSalida: "DEVOLVER_Y_SUPRIMIR_SEGUN_RETENCIONES",
  },
  subencargados: { estadoRegistro: "VERIFICADO", versionRegistro: 1, sha256Registro: sha256SubencargadosRegistry([{ id: "provider-a", producto: "Proveedor sintético", finalidad: "Procesamiento de prueba", paisIso2: "CO", instrumentoRef: "instrument:a" }]), verificadoEn: SERVER_DATE.toISOString(), entradas: [{ id: "provider-a", producto: "Proveedor sintético", finalidad: "Procesamiento de prueba", paisIso2: "CO", instrumentoRef: "instrument:a", estado: "VERIFICADO" }] },
  conservacion: { estado: "VERIFICADO", version: 1, sha256: "b".repeat(64), respaldoRef: "backup:a", verificadoEn: SERVER_DATE.toISOString() },
  seguridad: { estado: "VERIFICADO", version: 1, sha256: "c".repeat(64), controlesRef: "security:a", verificadoEn: SERVER_DATE.toISOString() },
};
const ANNEX_HASH = (() => {
  const result = crearSnapshotAnexoTenant({ empresaId: "tenant-a", projectId: "demo-legal-unit", authority: ANNEX_AUTHORITY, annexRecord: ANNEX_RECORD, capacidadesContrato: SNAPSHOT_CONTRATO.capacidades });
  if (!result.disponible) throw new Error("La fixture sintética del anexo está incompleta.");
  return result.sha256;
})();
const STANDARD_ANNEX = crearSnapshotAnexoEstandar({
  empresaId: "tenant-a",
  bundleId: STANDARD_BUNDLE.id,
  documento: {
    id: "anexo-tratamiento",
    version: "0.19",
    sha256: STANDARD_DOCUMENT_HASHES["anexo-tratamiento"],
  },
});
if (!STANDARD_ANNEX.disponible) throw new Error("La fixture estándar sintética es inválida.");

function harness(options: { rol?: string; active?: boolean; bundle?: BundleLegal; revoked?: boolean } = {}) {
  const bundle = options.bundle ?? LEGACY_BUNDLE;
  const standardAnnex = bundle.anexoModo === "ESTANDAR"
    ? crearSnapshotAnexoEstandar({
      empresaId: "tenant-a",
      bundleId: bundle.id,
      documento: (() => {
        const doc = bundle.documentos.find((item) => item.id === "anexo-tratamiento" && item.estado === "PUBLICADO");
        if (!doc) throw new Error("Falta el Anexo estándar en la fixture.");
        return { id: "anexo-tratamiento" as const, version: doc.version, sha256: doc.sha256 };
      })(),
    })
    : null;
  if (standardAnnex && !standardAnnex.disponible) throw new Error("El Anexo estándar de fixture no es válido.");
  const annexHash = standardAnnex?.disponible ? standardAnnex.sha256 : ANNEX_HASH;
  const records = new Map<string, Stored>();
  const writes: Array<{ path: string; data: Stored }> = [];
  const docRef = (collection: string, id: string) => {
    const path = `${collection}/${id}`;
    return {
      path,
      get: async () => snapshot(records.get(path)),
      collection: (child: string) => ({
        doc: (childId: string) => docRef(`${path}/${child}`, childId),
        orderBy: () => {
          let cursor: string | undefined;
          const query = { startAfter: (value: string) => { cursor = value; return query; }, limit: (limit: number) => ({ get: async () => ({ docs: [...records.entries()]
          .filter(([key]) => key.startsWith(`${path}/${child}/`) && !key.slice(`${path}/${child}/`.length).includes("/"))
          .filter(([key]) => !cursor || key.split("/").at(-1)! > cursor)
          .sort(([a], [b]) => a.localeCompare(b)).slice(0, limit)
          .map(([key, value]) => ({ id: key.split("/").at(-1), data: () => value })) }) }) };
          return query;
        },
      }),
    };
  };
  const db: any = {
    collection: (name: string) => ({ doc: (id: string) => docRef(name, id) }),
    runTransaction: async (work: (tx: any) => Promise<unknown>) => {
      const pending: Array<{ path: string; kind: "create" | "update"; data: Stored }> = [];
      const result = await work({
        get: async (ref: { path: string }) => snapshot(records.get(ref.path)),
        create: (ref: { path: string }, data: Stored) => { pending.push({ path: ref.path, kind: "create", data }); },
        update: (ref: { path: string }, data: Stored) => { pending.push({ path: ref.path, kind: "update", data }); },
      });
      for (const write of pending) {
        if (write.kind === "create") {
          if (records.has(write.path)) throw new Error("ALREADY_EXISTS");
          records.set(write.path, write.data);
          writes.push({ path: write.path, data: write.data });
        } else {
          const current = records.get(write.path);
          if (!current) throw new Error("NOT_FOUND");
          records.set(write.path, { ...current, ...write.data });
        }
      }
      return result;
    },
  };
  records.set("empresas/tenant-a", { estado: "trial", nombreComercial: "Empresa de prueba" });
  records.set("membresias/tenant-a_admin-a", {
    empresaId: "tenant-a", uid: "admin-a", rol: options.rol ?? "admin",
    estado: options.active === false ? "inactiva" : "activa", activo: options.active !== false,
  });
  records.set("suscripciones/tenant-a", {
    empresaId: "tenant-a", revision: 1, estado: "trialing", trialFin: "2027-11-23", periodoFin: "2027-11-23", snapshotContrato: SNAPSHOT_CONTRATO,
  });
  if (bundle.estado === "EXIGIBLE") {
    const contract = validarContrato(SNAPSHOT_CONTRATO, 1)!;
    const condiciones = proyectarCondiciones(contract);
    const documentos = bundle.documentosContractualesRequeridos.map((id) => {
      const doc = bundle.documentos.find((item) => item.id === id && item.estado === "PUBLICADO");
      if (!doc) throw new Error(`Documento contractual de fixture no publicado: ${id}`);
      return { id: doc.id, version: doc.version, sha256: doc.sha256 };
    });
    records.set(`${LEGAL_RELEASE_CONTROL_COLLECTION}/tenant-a`, {
      schemaVersion: 1,
      empresaId: "tenant-a",
      estado: "EXIGIBLE",
      revision: 1,
      bundleId: bundle.id,
      referenciaContrato: contract.referencia,
      sha256CondicionesComerciales: hashCondicionesComerciales(condiciones),
      sha256AnexoTenant: annexHash,
      ...(standardAnnex?.disponible ? {
        fuentesAnexoTenant: standardAnnex.fuentes,
        revisionAnexoTenant: null,
        revisionAutoridadContacto: null,
        revisionDesignacionContacto: null,
      } : {
        revisionAnexoTenant: ANNEX_RECORD.revision,
        revisionAutoridadContacto: ANNEX_AUTHORITY.revision,
        revisionDesignacionContacto: ANNEX_AUTHORITY.contacto.designacionVersion,
      }),
      documentos,
      revisionContrato: 1,
      relacionVigenteId: null,
      estadoContrato: "trialing",
      snapshotContrato: SNAPSHOT_CONTRATO,
      vigenciaComercialFin: new Date("2027-11-23T00:00:00.000Z"),
      aceptacion: null,
    });
  }
  const dependencies = {
    db,
    bundle,
    projectId: "demo-legal-unit",
    loadTenantAnnex: async ({ empresaId, capacidadesContrato, bundle: requestedBundle }: { empresaId: string; capacidadesContrato: string[]; bundle?: BundleLegal }) => {
      const currentBundle = requestedBundle ?? bundle;
      if (currentBundle.anexoModo === "ESTANDAR") {
        const doc = currentBundle.documentos.find((item) => item.id === "anexo-tratamiento" && item.estado === "PUBLICADO");
        if (!doc) return { disponible: false as const, faltantes: ["Anexo estándar de fixture"] };
        return crearSnapshotAnexoEstandar({ empresaId, bundleId: currentBundle.id,
          documento: { id: "anexo-tratamiento", version: doc.version, sha256: doc.sha256 } });
      }
      return crearSnapshotAnexoTenant({
        empresaId, projectId: "demo-legal-unit", authority: { ...ANNEX_AUTHORITY, empresaId },
        annexRecord: { ...ANNEX_RECORD, empresaId }, capacidadesContrato,
      });
    },
    exigirTenant: async () => ({ id: "tenant-a", estado: "trial", rol: options.rol ?? "admin", permisos: [], paisFiscal: "CO" }) as any,
    getUser: async () => ({ disabled: false, ...(options.revoked ? { tokensValidAfterTime: "2026-11-23T18:00:00.000Z" } : {}) }),
    serverTimestamp: () => ({ toDate: () => SERVER_DATE }),
  } as any;
  return { records, writes, dependencies };
}

function snapshot(data: Stored | undefined) {
  return { exists: data !== undefined, data: () => data };
}

function prepareReleaseForContract(h: { records: Map<string, Stored> }, referencia: string, contrato: Stored, revision: number) {
  const releasePath = `${LEGAL_RELEASE_CONTROL_COLLECTION}/tenant-a`;
  const current = h.records.get(releasePath);
  if (!current) throw new Error("CONTROL_FIXTURE_MISSING");
  const conditions = proyectarCondiciones({ referencia, snapshot: contrato } as any);
  const relationId = referencia.startsWith("relacion:") ? referencia.slice("relacion:".length) : null;
  const relation = relationId ? h.records.get(`suscripciones/tenant-a/relaciones/${relationId}`) : null;
  const subscription = h.records.get("suscripciones/tenant-a")!;
  const commercialState = relation?.estado ?? subscription.estado;
  const commercialEnd = commercialState === "trialing"
    ? relation?.trialFin ?? subscription.trialFin ?? (contrato.vigencia as Stored).fin
    : relation?.periodoFin ?? subscription.periodoFin ?? (contrato.vigencia as Stored).fin;
  h.records.set(releasePath, {
    ...current,
    revision,
    referenciaContrato: referencia,
    sha256CondicionesComerciales: hashCondicionesComerciales(conditions),
    revisionContrato: relation?.revision ?? subscription.revision,
    relacionVigenteId: relationId,
    estadoContrato: commercialState,
    snapshotContrato: contrato,
    vigenciaComercialFin: new Date(`${commercialEnd}T00:00:00.000Z`),
    aceptacion: null,
  });
}

function request(data: Stored = {}, overrides: Stored = {}) {
  return {
    auth: { uid: "admin-a", token: { empresaId: "tenant-a", rol: "admin", auth_time: 1_700_000_000 } },
    data: { bundleId: READY_BUNDLE.id, aceptoTerminos: true, aceptoAnexo: true, declaroFacultad: true,
      confirmoInstruccionesAnexo: true, sha256AnexoTenant: ANNEX_HASH,
      correlationId: "legal-correlation-01", referenciaContrato: REFERENCIA_CONTRATO, ...data },
    ...overrides,
  };
}

function standardRequest(data: Stored = {}, overrides: Stored = {}) {
  const base = request({
    bundleId: STANDARD_BUNDLE.id,
    sha256AnexoTenant: STANDARD_ANNEX.sha256,
    ...data,
  }, overrides);
  const requestData: Stored = { ...base.data };
  delete requestData.confirmoInstruccionesAnexo;
  return { ...base, data: requestData };
}

test("un bundle en preparación se muestra, pero no se presenta como aceptación exigible", async () => {
  const h = harness({ bundle: DRAFT_BUNDLE });
  const state = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(state.estado, "PREPARACION");
  assert.equal(state.requiereAceptacion, false);
  assert.equal(state.aceptado, false);
  assert.equal(state.condicionesComerciales?.precio.importe, 1800000);
  assert.equal(state.condicionesComerciales?.trialDias, null);
  assert.ok(state.documentos.every((doc) => doc.estado === "BORRADOR"));
  assert.equal(h.writes.length, 0);
});

test("impide registrar una aceptación mientras los documentos sigan en revisión", async () => {
  const h = harness({ bundle: DRAFT_BUNDLE });
  await assert.rejects(
    aceptarDocumentosLegalesTenant(request(), h.dependencies),
    (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition",
  );
  assert.equal(h.writes.length, 0);
});

test("aceptación contractual se registra una vez, con actor, tenant, bundle, hash y fecha servidor", async () => {
  const h = harness({ bundle: READY_BUNDLE });
  const result = await aceptarDocumentosLegalesTenant(request(), h.dependencies);
  const replay = await aceptarDocumentosLegalesTenant(request({ correlationId: "retry-correlation" }), h.dependencies);
  const write = h.writes[0];
  const saved = h.records.get(write.path)!;
  assert.equal(h.writes.length, 1);
  assert.equal(result.idempotente, false);
  assert.equal(replay.idempotente, true);
  assert.equal(result.aceptacionId, replay.aceptacionId);
  assert.equal(result.aceptadoEn, SERVER_DATE.toISOString());
  assert.equal(saved.empresaId, "tenant-a");
  assert.equal(saved.uid, "admin-a");
  assert.equal(saved.facultadRepresentacionDeclarada, true);
  assert.equal(saved.schemaVersion, 2);
  assert.equal(saved.sha256AnexoTenant, ANNEX_HASH);
  assert.equal(saved.anexoTenant.empresaId, "tenant-a");
  assert.equal(saved.referenciaContrato, REFERENCIA_CONTRATO);
  assert.equal(saved.condicionesComerciales.precio.importe, 1800000);
  assert.match(saved.sha256CondicionesComerciales, /^[a-f0-9]{64}$/);
  assert.equal(saved.documentos.length, 2);
  assert.equal(h.records.get(`${LEGAL_RELEASE_CONTROL_COLLECTION}/tenant-a`)?.aceptacion?.aceptacionId, result.aceptacionId);
  assert.ok(saved.documentos.every((doc: Stored) => READY_BUNDLE.documentos.find((item) => item.id === doc.id)?.sha256 === doc.sha256));
  assert.equal("pin" in saved || "password" in saved || "token" in saved, false);
  assert.equal("autorizacionPersonal" in saved, false);
  const state = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(state.aceptado, true);
  assert.equal(state.aceptacionId, result.aceptacionId);
  assert.equal(state.documentosAceptados?.length, 2);
  assert.equal(state.sha256CondicionesComerciales, saved.sha256CondicionesComerciales);
  assert.equal(state.sha256AnexoTenant, saved.sha256AnexoTenant);
  assert.equal(state.historial.length, 1);
  assert.equal(state.historial[0].uid, "admin-a");
  assert.equal(state.historial[0].aceptacionId, result.aceptacionId);
  assert.equal(state.historialLimitado, false);
});

test("el Anexo estándar se acepta sin ficha ni confirmación de instrucciones particulares", async () => {
  const h = harness({ bundle: STANDARD_BUNDLE });
  const before = await consultarEstadoLegalTenant(standardRequest(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(before.anexoModo, "ESTANDAR");
  assert.equal(before.aceptacionDisponible, true);
  assert.equal(before.anexoTenant?.schemaVersion, 2);
  assert.deepEqual(Object.keys(before.anexoTenant ?? {}).sort(), ["bundleId", "documento", "empresaId", "schemaVersion"]);
  assert.equal("perfil" in (before.anexoTenant ?? {}), false);

  const result = await aceptarDocumentosLegalesTenant(standardRequest(), h.dependencies);
  const replay = await aceptarDocumentosLegalesTenant(standardRequest({ correlationId: "standard-retry" }), h.dependencies);
  const saved = h.records.get(h.writes[0].path)!;
  assert.equal(h.writes.length, 1);
  assert.equal(result.idempotente, false);
  assert.equal(replay.idempotente, true);
  assert.equal(saved.schemaVersion, 3);
  assert.equal(saved.modoAnexo, "ESTANDAR");
  assert.equal(saved.anexoTenant.schemaVersion, 2);
  assert.deepEqual(Object.keys(saved.anexoTenant).sort(), ["bundleId", "documento", "empresaId", "schemaVersion"]);
  assert.equal(saved.empresaId, "tenant-a");
  assert.equal(saved.uid, "admin-a");
  assert.equal(saved.sha256AnexoTenant, STANDARD_ANNEX.sha256);
  assert.equal(saved.documentos.find((doc: Stored) => doc.id === "anexo-tratamiento")?.sha256, STANDARD_DOCUMENT_HASHES["anexo-tratamiento"]);
  assert.doesNotMatch(JSON.stringify(saved.anexoTenant), /rut|representante|instrucciones|contacto|proveedor/i);

  const after = await consultarEstadoLegalTenant(standardRequest(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(after.aceptado, true);
  assert.equal(after.anexoModo, "ESTANDAR");
  assert.equal(after.aceptacionId, result.aceptacionId);
  assert.equal(after.historial.length, 1);
  assert.equal(after.historial[0].modoAnexo, "ESTANDAR");
});

test("el Anexo estándar no se acepta desde rol no administrador ni desde otro tenant", async () => {
  const seller = harness({ bundle: STANDARD_BUNDLE, rol: "vendedor" });
  await assert.rejects(aceptarDocumentosLegalesTenant(standardRequest(), seller.dependencies),
    (error: unknown) => error instanceof HttpsError && error.code === "permission-denied");
  assert.equal(seller.writes.length, 0);

  const otherTenant = harness({ bundle: STANDARD_BUNDLE });
  await assert.rejects(aceptarDocumentosLegalesTenant(standardRequest({}, {
    auth: { uid: "admin-b", token: { empresaId: "tenant-b", rol: "admin", auth_time: 1_700_000_000 } },
  }), otherTenant.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "permission-denied");
  assert.equal(otherTenant.writes.length, 0);
});

test("rechaza rol distinto de admin y membresía inactiva", async () => {
  const seller = harness({ rol: "vendedor", bundle: READY_BUNDLE });
  await assert.rejects(aceptarDocumentosLegalesTenant(request(), seller.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "permission-denied");
  const inactive = harness({ active: false, bundle: READY_BUNDLE });
  await assert.rejects(aceptarDocumentosLegalesTenant(request(), inactive.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "permission-denied");
  for (const rol of ["marketing", "saas_operador"]) {
    const nonAdmin = harness({ bundle: READY_BUNDLE });
    const auth = request().auth!;
    await assert.rejects(
      aceptarDocumentosLegalesTenant(request({}, { auth: { ...auth, token: { ...auth.token, rol } } }), nonAdmin.dependencies),
      (error: unknown) => error instanceof HttpsError && error.code === "permission-denied",
    );
    assert.equal(nonAdmin.writes.length, 0);
  }
  const mismatch = harness({ bundle: READY_BUNDLE });
  const adminAuth = request().auth!;
  await assert.rejects(
    aceptarDocumentosLegalesTenant(request({}, { auth: { ...adminAuth, token: { ...adminAuth.token, empresaId: "tenant-b" } } }), mismatch.dependencies),
    (error: unknown) => error instanceof HttpsError && error.code === "permission-denied",
  );
  const operatorWithoutMembership = harness({ bundle: READY_BUNDLE });
  await assert.rejects(
    aceptarDocumentosLegalesTenant(request({}, { auth: { uid: "operator-a", token: { empresaId: "tenant-a", rol: "admin", auth_time: 1_700_000_000 } } }), operatorWithoutMembership.dependencies),
    (error: unknown) => error instanceof HttpsError && error.code === "permission-denied",
  );
  assert.equal(operatorWithoutMembership.writes.length, 0);
});

test("rechaza el payload con autoridad o versiones enviadas por el cliente", async () => {
  const h = harness({ bundle: READY_BUNDLE });
  await assert.rejects(aceptarDocumentosLegalesTenant(request({ empresaId: "tenant-b" }), h.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "invalid-argument");
  await assert.rejects(aceptarDocumentosLegalesTenant(request({ sha256: "0".repeat(64) }), h.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "invalid-argument");
  await assert.rejects(aceptarDocumentosLegalesTenant(request({ sha256AnexoTenant: "invalid" }), h.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "invalid-argument");
  await assert.rejects(aceptarDocumentosLegalesTenant(request({ declaroFacultad: false }), h.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "invalid-argument");
  assert.equal(h.writes.length, 0);
});

test("rechaza sesiones revocadas", async () => {
  const h = harness({ bundle: READY_BUNDLE, revoked: true });
  await assert.rejects(aceptarDocumentosLegalesTenant(request(), h.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "unauthenticated");
  assert.equal(h.writes.length, 0);
});

test("no permite aceptar sin snapshot contractual ni con una referencia desactualizada", async () => {
  const missing = harness({ bundle: READY_BUNDLE });
  missing.records.delete("suscripciones/tenant-a");
  await assert.rejects(aceptarDocumentosLegalesTenant(request(), missing.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition");
  assert.equal(missing.writes.length, 0);

  const stale = harness({ bundle: READY_BUNDLE });
  stale.records.set("suscripciones/tenant-a", { empresaId: "tenant-a", revision: 2, snapshotContrato: SNAPSHOT_CONTRATO });
  await assert.rejects(aceptarDocumentosLegalesTenant(request(), stale.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition");
  assert.equal(stale.writes.length, 0);
});

test("bloquea aceptación si falta una ficha verificada o cambió después de que el admin la revisó", async () => {
  const missing = harness({ bundle: READY_BUNDLE });
  missing.dependencies.loadTenantAnnex = async () => ({ disponible: false, faltantes: ["proveedor o instrucciones pendientes"] });
  const state = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), missing.dependencies);
  assert.equal(state.aceptacionDisponible, false);
  assert.deepEqual(state.faltantesAnexoTenant, ["proveedor o instrucciones pendientes"]);
  await assert.rejects(aceptarDocumentosLegalesTenant(request(), missing.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition");
  assert.equal(missing.writes.length, 0);

  const changed = harness({ bundle: READY_BUNDLE });
  changed.dependencies.loadTenantAnnex = async ({ empresaId, capacidadesContrato }: { empresaId: string; capacidadesContrato: string[] }) => crearSnapshotAnexoTenant({
    empresaId,
    projectId: "demo-legal-unit",
    authority: ANNEX_AUTHORITY,
    annexRecord: { ...ANNEX_RECORD, revision: 2 },
    capacidadesContrato,
  });
  await assert.rejects(aceptarDocumentosLegalesTenant(request(), changed.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition");
  assert.equal(changed.writes.length, 0);
});

test("usa la relación contractual vigente por encima del snapshot raíz histórico", async () => {
  const h = harness({ bundle: READY_BUNDLE });
  const snapshotActual = { ...SNAPSHOT_CONTRATO, precio: { importe: 1900000, moneda: "COP" } };
  h.records.set("suscripciones/tenant-a/relaciones/_vigente", { relacionVigenteId: "contrato-actual" });
  h.records.set("suscripciones/tenant-a/relaciones/contrato-actual", {
    relacionId: "contrato-actual", empresaId: "tenant-a", schemaVersion: 1, revision: 4,
    estado: "trialing", trialFin: "2027-11-23", snapshotContrato: snapshotActual,
  });
  prepareReleaseForContract(h, "relacion:contrato-actual", snapshotActual, 2);

  const state = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(state.condicionesComerciales?.precio.importe, 1900000);
  assert.equal(state.condicionesComerciales?.referenciaContrato, "relacion:contrato-actual");
  assert.equal(state.exigibilidadTenant, "EXIGIBLE");
  assert.equal(state.aceptacionDisponible, true);
  const currentAcceptance = await aceptarDocumentosLegalesTenant(request({ referenciaContrato: "relacion:contrato-actual" }), h.dependencies);
  assert.equal(currentAcceptance.referenciaContrato, "relacion:contrato-actual");
  await assert.rejects(aceptarDocumentosLegalesTenant(request({ referenciaContrato: REFERENCIA_CONTRATO }), h.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition");
  assert.equal(h.writes.length, 1);
});


test("una relación contractual nueva exige una aceptación y un recibo nuevos", async () => {
  const h = harness({ bundle: READY_BUNDLE });
  const first = await aceptarDocumentosLegalesTenant(request(), h.dependencies);
  const renewedReference = "relacion:contrato-renovado";
  h.records.set("suscripciones/tenant-a/relaciones/_vigente", { relacionVigenteId: "contrato-renovado" });
  h.records.set("suscripciones/tenant-a/relaciones/contrato-renovado", {
    relacionId: "contrato-renovado", empresaId: "tenant-a", schemaVersion: 1, revision: 2,
    estado: "trialing", trialFin: "2027-11-23",
    snapshotContrato: { ...SNAPSHOT_CONTRATO, precio: { importe: 1900000, moneda: "COP" } },
  });
  const renewedSnapshot = { ...SNAPSHOT_CONTRATO, precio: { importe: 1900000, moneda: "COP" } };
  prepareReleaseForContract(h, renewedReference, renewedSnapshot, 2);

  const state = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(state.aceptado, false);
  assert.equal(state.requiereAceptacion, true);
  const renewed = await aceptarDocumentosLegalesTenant(request({ referenciaContrato: renewedReference }), h.dependencies);
  assert.notEqual(renewed.aceptacionId, first.aceptacionId);
  assert.equal(h.writes.length, 2);
  h.records.set("empresas/tenant-b/aceptacionesLegales/foreign", { empresaId: "tenant-b", uid: "foreign-user" });
  const history = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(history.historial.length, 2);
  assert.ok(history.historial.every((entry: { uid: string }) => entry.uid === "admin-a"));
});

test("bloquea el release si cambió el snapshot contractual bajo la misma referencia", async () => {
  const h = harness({ bundle: READY_BUNDLE });
  h.records.set("suscripciones/tenant-a/relaciones/_vigente", { relacionVigenteId: "contrato-actual" });
  h.records.set("suscripciones/tenant-a/relaciones/contrato-actual", {
    relacionId: "contrato-actual", empresaId: "tenant-a", schemaVersion: 1, revision: 4,
    estado: "trialing", trialFin: "2027-11-23",
    snapshotContrato: SNAPSHOT_CONTRATO,
  });
  prepareReleaseForContract(h, "relacion:contrato-actual", SNAPSHOT_CONTRATO, 2);
  const reference = "relacion:contrato-actual";
  await aceptarDocumentosLegalesTenant(request({ referenciaContrato: reference }), h.dependencies);
  h.records.set("suscripciones/tenant-a/relaciones/contrato-actual", {
    relacionId: "contrato-actual", empresaId: "tenant-a", schemaVersion: 1, revision: 4,
    estado: "trialing", trialFin: "2027-11-23",
    snapshotContrato: { ...SNAPSHOT_CONTRATO, precio: { importe: 2000000, moneda: "COP" } },
  });
  const state = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(state.exigibilidadTenant, "BLOQUEADA");
  assert.equal(state.aceptado, false);
  await assert.rejects(
    aceptarDocumentosLegalesTenant(request(), h.dependencies),
    (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition",
  );
});

test("bloquea aceptación y operaciones cuando el Trial contractual venció", async () => {
  const h = harness({ bundle: READY_BUNDLE });
  const subscription = h.records.get("suscripciones/tenant-a")!;
  h.records.set("suscripciones/tenant-a", { ...subscription, trialFin: "2000-01-01" });

  const state = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(state.exigibilidadTenant, "BLOQUEADA");
  assert.equal(state.aceptado, false);
  assert.equal(state.aceptacionDisponible, false);

  await assert.rejects(
    aceptarDocumentosLegalesTenant(request(), h.dependencies),
    (error: unknown) => error instanceof HttpsError && error.code === "failed-precondition",
  );
  assert.equal(h.writes.length, 0);
});

test("rechaza un recibo alterado aunque conserve la huella original", async () => {
  const h = harness({ bundle: READY_BUNDLE });
  await aceptarDocumentosLegalesTenant(request(), h.dependencies);
  const path = h.writes[0].path;
  const receipt = h.records.get(path)!;
  h.records.set(path, {
    ...receipt,
    condicionesComerciales: { ...receipt.condicionesComerciales, precio: { importe: 1, moneda: "COP" } },
  });

  await assert.rejects(
    consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies),
    (error: unknown) => error instanceof HttpsError && error.code === "data-loss",
  );
});

test("rechaza recibos sin identidad o fecha verificable en consulta y reintento", async () => {
  for (const cambio of [{ aceptacionId: "otro" }, { aceptadoEn: null }, { aceptadoEn: { toDate: () => new Date("invalid") } }]) {
    const h = harness({ bundle: READY_BUNDLE });
    await aceptarDocumentosLegalesTenant(request(), h.dependencies);
    const path = h.writes[0].path;
    h.records.set(path, { ...h.records.get(path), ...cambio });
    const isDataLoss = (error: unknown) => error instanceof HttpsError && error.code === "data-loss";
    await assert.rejects(consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies), isDataLoss);
    await assert.rejects(aceptarDocumentosLegalesTenant(request(), h.dependencies), isDataLoss);
    assert.equal(h.writes.length, 1);
  }
});

test("pagina todo el historial del tenant sin repetir y rechaza cursores inválidos", async () => {
  const h = harness({ bundle: READY_BUNDLE });
  await aceptarDocumentosLegalesTenant(request(), h.dependencies);
  const receipt = h.records.get(h.writes[0].path)!;
  for (let i = 0; i < 54; i++) {
    const actor = `admin-history-${i}`;
    const id = createHash("sha256").update(["tenant-a", REFERENCIA_CONTRATO, actor, READY_BUNDLE.id, ANNEX_HASH].join("\n")).digest("hex");
    h.records.set(`empresas/tenant-a/aceptacionesLegales/${id}`, { ...receipt, aceptacionId: id, uid: actor });
  }
  const first = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(first.historial.length, 50);
  assert.ok(first.siguienteCursor);
  const second = await consultarEstadoLegalTenant(request(undefined as never, { data: { cursor: first.siguienteCursor } }), h.dependencies);
  assert.equal(second.historial.length, 5);
  assert.equal(second.siguienteCursor, null);
  assert.equal(new Set([...first.historial, ...second.historial].map(item => item.aceptacionId)).size, 55);
  await assert.rejects(consultarEstadoLegalTenant(request(undefined as never, { data: { cursor: "../otro" } }), h.dependencies), (error: unknown) => error instanceof HttpsError && error.code === "invalid-argument");
});

test("el historial conserva recibos V1 anteriores y valida sus IDs legados", async () => {
  const h = harness({ bundle: READY_BUNDLE });
  const legacyUid = "admin-legacy";
  const legacyId = createHash("sha256").update(["tenant-a", REFERENCIA_CONTRATO, legacyUid, READY_BUNDLE.id].join("\n")).digest("hex");
  const current = await aceptarDocumentosLegalesTenant(request(), h.dependencies);
  const receipt = h.records.get(h.writes[0].path)!;
  h.records.set(`empresas/tenant-a/aceptacionesLegales/${legacyId}`, {
    ...receipt,
    schemaVersion: 1,
    aceptacionId: legacyId,
    uid: legacyUid,
    sha256AnexoTenant: undefined,
    anexoTenant: undefined,
  });
  const state = await consultarEstadoLegalTenant(request(undefined as never, { data: undefined }), h.dependencies);
  assert.equal(state.aceptacionId, current.aceptacionId);
  assert.equal(state.historial.length, 2);
  assert.ok(state.historial.some((item: { uid: string }) => item.uid === legacyUid));
});
