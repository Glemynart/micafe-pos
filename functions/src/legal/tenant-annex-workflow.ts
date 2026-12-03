import { createHash } from "node:crypto";
import { FieldValue, getFirestore, type Firestore, type DocumentSnapshot, type Transaction } from "firebase-admin/firestore";
import { getAuth } from "firebase-admin/auth";
import { HttpsError } from "firebase-functions/v2/https";
import { autorizarPlataforma, type TokenPlataforma } from "../platform/authorization";
import type { FacultadPlataforma } from "../platform/contracts";
import { crearObligacionAuditoria, emitirObligacionAuditoria } from "../platform/audit";
import { exigirTenantActivo } from "../tenant-configuration/authority";
import {
  EXPORT_CONTACT_AUTHORITY_COLLECTION,
  TENANT_ANNEX_COLLECTION,
  crearSnapshotAnexoTenant,
  sha256SubencargadosRegistry,
  validarAutoridadContacto,
  CATEGORIAS_DATOS_ANEXO_TENANT,
  FINALIDADES_ANEXO_TENANT,
  INSTRUCCIONES_SALIDA_ANEXO_TENANT,
  TITULARES_ANEXO_TENANT,
} from "./tenant-annex";
import { EXPORT_CONTACT_DESIGNATION_COLLECTION, validarDesignacionContactoActiva } from "./contact-designation";
import { leerContratoVigenteEnTransaccion } from "./handler";
import { invalidarControlLegalPorCambioFuente } from "./release-invalidation";

export const TENANT_ANNEX_DECLARATIONS_COLLECTION = "saas_legal_tenant_annex_declarations";
export const TENANT_ANNEX_COMMANDS_COLLECTION = "saas_legal_tenant_annex_commands";
export const LEGAL_ANNEX_VERIFY_FACULTY = "LEGAL_TENANT_ANNEX_VERIFY" as const;
const ID = /^[A-Za-z0-9_-]{1,120}$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-8][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;
const DIGEST = /^[a-f0-9]{64}$/;
const OPAQUE_REF = /^[A-Za-z][A-Za-z0-9._:-]{7,119}$/;
const SOURCES_IDENTIDAD = new Set(["RUT", "REGISTRO_PUBLICO", "CERTIFICADO_CAMARA"]);
const SOURCES_REPRESENTACION = new Set(["RUT", "CERTIFICADO_CAMARA", "DESIGNACION_AUTORIZADA"]);
const EXIT_INSTRUCTIONS = new Set<string>(INSTRUCCIONES_SALIDA_ANEXO_TENANT);
const HOLDERS = new Set<string>(TITULARES_ANEXO_TENANT);
const CATEGORIES = new Set<string>(CATEGORIAS_DATOS_ANEXO_TENANT);
const PURPOSES = new Set<string>(FINALIDADES_ANEXO_TENANT);

type Request = { auth?: { uid: string; token: Record<string, unknown> }; data?: unknown };
type UserRecordLike = { disabled?: boolean; tokensValidAfterTime?: string };
type Dependencies = {
  db?: Firestore;
  projectId?: string;
  now?: () => Date;
  getUser?: (uid: string) => Promise<UserRecordLike>;
  serverTimestamp?: () => unknown;
  readCurrentContract?: (tx: Transaction, empresaId: string) => Promise<{ snapshot: { capacidades: string[] } } | null>;
};
type Declaration = {
  perfil: { nombreComercial: string; tipoPersona: "NATURAL" | "JURIDICA" };
  representante: { referenciaDesignacion: string; designadoEn: string };
  instrucciones: {
    referencia: string;
    titulares: string[];
    categoriasDatos: string[];
    finalidades: string[];
    instruccionSalida: "DEVOLVER_Y_SUPRIMIR_SEGUN_RETENCIONES" | "DEVOLVER_Y_SOLICITAR_SUPRESION";
  };
};
type Verification = {
  referenciaIdentidad: string;
  fuenteIdentidad: string;
  nombreComercialVerificado: string;
  tipoPersonaVerificada: "NATURAL" | "JURIDICA";
  referenciaRepresentacion: string;
  fuenteRepresentacion: string;
  fechaRepresentacionVerificada: string;
  subencargados: Array<{ id: string; producto: string; finalidad: string; paisIso2: string; instrumentoRef: string }>;
  versionRegistroSubencargados: number;
  conservacion: { version: number; sha256: string; respaldoRef: string };
  seguridad: { version: number; sha256: string; controlesRef: string };
};

function fail(code: HttpsError["code"], reason: string): never {
  throw new HttpsError(code, reason);
}
function isRecord(value: unknown): value is Record<string, unknown> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}
function onlyKeys(value: Record<string, unknown>, allowed: string[]): boolean {
  const keys = new Set(allowed);
  return Object.keys(value).every((key) => keys.has(key));
}
function validOpaqueReference(value: unknown): value is string {
  return typeof value === "string" && OPAQUE_REF.test(value)
    && !/@|:\/\/|www\.|bearer|eyJ[A-Za-z0-9_-]{10}/i.test(value)
    // Reject document/phone numbers even when users add separators such as
    // dots, spaces, or hyphens to evade the contiguous-digit check.
    && (value.match(/\d/g)?.length ?? 0) < 6;
}
function validText(value: unknown, max: number): value is string {
  return typeof value === "string" && value.trim().length > 0 && value.length <= max
    && !/[\r\n\u0000-\u001f]/.test(value);
}
function validIsoDate(value: unknown, now: Date): value is string {
  return typeof value === "string" && Number.isFinite(Date.parse(value))
    && new Date(value).toISOString() === value && Date.parse(value) <= now.getTime();
}
function stringList(value: unknown, allowed: Set<string>): value is string[] {
  return Array.isArray(value) && value.length > 0 && value.length <= allowed.size
    && value.every((item) => typeof item === "string" && allowed.has(item))
    && new Set(value).size === value.length;
}
function normalizarLista(values: string[]): string[] {
  return [...values].sort((a, b) => a.localeCompare(b, "en"));
}
function safeRevision(value: unknown): value is number {
  return Number.isSafeInteger(value) && (value as number) >= 0;
}
function versionId(revision: number): string {
  return "v" + String(revision).padStart(6, "0");
}
function commandReference(db: Firestore, empresaId: string, requestId: string) {
  return db.collection(TENANT_ANNEX_COMMANDS_COLLECTION).doc(empresaId + "_" + requestId);
}
function parseDeclaration(value: unknown, now: Date): { requestId: string; expectedRevision: number; declaration: Declaration; fingerprint: string } {
  if (!isRecord(value) || !onlyKeys(value, [
    "requestId", "expectedRevision", "nombreComercial", "tipoPersona", "referenciaDesignacion",
    "designadoEn", "referenciaInstrucciones", "titulares", "categoriasDatos", "finalidades",
    "instruccionSalida", "confirmoInstrucciones",
  ])) fail("invalid-argument", "LEGAL_ANNEX_DECLARATION_INVALID");
  if (typeof value.requestId !== "string" || !UUID.test(value.requestId)
    || !safeRevision(value.expectedRevision)
    || !validText(value.nombreComercial, 160)
    || (value.tipoPersona !== "NATURAL" && value.tipoPersona !== "JURIDICA")
    || !validOpaqueReference(value.referenciaDesignacion)
    || !validIsoDate(value.designadoEn, now)
    || !validOpaqueReference(value.referenciaInstrucciones)
    || !stringList(value.titulares, HOLDERS)
    || !stringList(value.categoriasDatos, CATEGORIES)
    || !stringList(value.finalidades, PURPOSES)
    || typeof value.instruccionSalida !== "string" || !EXIT_INSTRUCTIONS.has(value.instruccionSalida)
    || value.confirmoInstrucciones !== true) fail("invalid-argument", "LEGAL_ANNEX_DECLARATION_INVALID");
  const declaration: Declaration = {
    perfil: { nombreComercial: value.nombreComercial.trim(), tipoPersona: value.tipoPersona },
    representante: { referenciaDesignacion: value.referenciaDesignacion, designadoEn: value.designadoEn },
    instrucciones: {
      referencia: value.referenciaInstrucciones,
      titulares: normalizarLista(value.titulares),
      categoriasDatos: normalizarLista(value.categoriasDatos),
      finalidades: normalizarLista(value.finalidades),
      instruccionSalida: value.instruccionSalida as Declaration["instrucciones"]["instruccionSalida"],
    },
  };
  const requestId = value.requestId;
  const expectedRevision = value.expectedRevision as number;
  return {
    requestId, expectedRevision, declaration,
    fingerprint: createHash("sha256").update(JSON.stringify({ requestId, expectedRevision, declaration }), "utf8").digest("hex"),
  };
}
function parseVerification(value: unknown): { requestId: string; empresaId: string; expectedRevision: number; verification: Verification; fingerprint: string } {
  if (!isRecord(value) || !onlyKeys(value, [
    "requestId", "empresaId", "expectedRevision", "referenciaIdentidad", "fuenteIdentidad",
    "nombreComercialVerificado", "tipoPersonaVerificada", "referenciaRepresentacion", "fuenteRepresentacion",
    "fechaRepresentacionVerificada", "subencargados", "versionRegistroSubencargados",
    "conservacion", "seguridad", "confirmaciones",
  ])) fail("invalid-argument", "LEGAL_ANNEX_VERIFICATION_INVALID");
  const confirmations = isRecord(value.confirmaciones) ? value.confirmaciones : {};
  const confirmationsValid = onlyKeys(confirmations, [
    "identidad", "representacion", "instrucciones", "subencargados", "conservacion", "seguridad",
  ]) && ["identidad", "representacion", "instrucciones", "subencargados", "conservacion", "seguridad"]
    .every((key) => confirmations[key] === true);
  const providers = Array.isArray(value.subencargados) ? value.subencargados : [];
  const providersValid = providers.length > 0 && providers.length <= 20 && providers.every((entry) => isRecord(entry)
    && onlyKeys(entry, ["id", "producto", "finalidad", "paisIso2", "instrumentoRef"])
    && typeof entry.id === "string" && ID.test(entry.id)
    && validText(entry.producto, 120) && validText(entry.finalidad, 180)
    && typeof entry.paisIso2 === "string" && /^[A-Z]{2}$/.test(entry.paisIso2)
    && validOpaqueReference(entry.instrumentoRef))
    && new Set(providers.map((entry: Record<string, unknown>) => entry.id)).size === providers.length;
  const retention = isRecord(value.conservacion) ? value.conservacion : {};
  const security = isRecord(value.seguridad) ? value.seguridad : {};
  if (typeof value.requestId !== "string" || !UUID.test(value.requestId)
    || typeof value.empresaId !== "string" || !ID.test(value.empresaId)
    || !safeRevision(value.expectedRevision) || !validOpaqueReference(value.referenciaIdentidad)
    || typeof value.fuenteIdentidad !== "string" || !SOURCES_IDENTIDAD.has(value.fuenteIdentidad)
    || !validText(value.nombreComercialVerificado, 160)
    || (value.tipoPersonaVerificada !== "NATURAL" && value.tipoPersonaVerificada !== "JURIDICA")
    || !validOpaqueReference(value.referenciaRepresentacion)
    || typeof value.fuenteRepresentacion !== "string" || !SOURCES_REPRESENTACION.has(value.fuenteRepresentacion)
    || !validIsoDate(value.fechaRepresentacionVerificada, new Date())
    || !providersValid || !Number.isSafeInteger(value.versionRegistroSubencargados) || (value.versionRegistroSubencargados as number) < 1
    || !onlyKeys(retention, ["version", "sha256", "respaldoRef"])
    || !Number.isSafeInteger(retention.version) || (retention.version as number) < 1 || typeof retention.sha256 !== "string" || !DIGEST.test(retention.sha256)
    || !validOpaqueReference(retention.respaldoRef)
    || !onlyKeys(security, ["version", "sha256", "controlesRef"])
    || !Number.isSafeInteger(security.version) || (security.version as number) < 1 || typeof security.sha256 !== "string" || !DIGEST.test(security.sha256)
    || !validOpaqueReference(security.controlesRef) || !confirmationsValid) {
    fail("invalid-argument", "LEGAL_ANNEX_VERIFICATION_INVALID");
  }
  const verification: Verification = {
    referenciaIdentidad: value.referenciaIdentidad,
    fuenteIdentidad: value.fuenteIdentidad,
    nombreComercialVerificado: value.nombreComercialVerificado.trim(),
    tipoPersonaVerificada: value.tipoPersonaVerificada,
    referenciaRepresentacion: value.referenciaRepresentacion,
    fuenteRepresentacion: value.fuenteRepresentacion,
    fechaRepresentacionVerificada: value.fechaRepresentacionVerificada,
    subencargados: providers.map((entry: Record<string, unknown>) => ({
      id: entry.id as string,
      producto: (entry.producto as string).trim(),
      finalidad: (entry.finalidad as string).trim(),
      paisIso2: entry.paisIso2 as string,
      instrumentoRef: entry.instrumentoRef as string,
    })).sort((a, b) => a.id.localeCompare(b.id, "en")),
    versionRegistroSubencargados: value.versionRegistroSubencargados as number,
    conservacion: { version: retention.version as number, sha256: retention.sha256 as string, respaldoRef: retention.respaldoRef as string },
    seguridad: { version: security.version as number, sha256: security.sha256 as string, controlesRef: security.controlesRef as string },
  };
  return {
    requestId: value.requestId, empresaId: value.empresaId, expectedRevision: value.expectedRevision as number,
    verification, fingerprint: createHash("sha256").update(JSON.stringify({
      requestId: value.requestId, empresaId: value.empresaId, expectedRevision: value.expectedRevision,
      verification, confirmations,
    }), "utf8").digest("hex"),
  };
}
function commandReplay(snapshot: any, fingerprint: string) {
  if (!snapshot.exists) return null;
  const prior = snapshot.data();
  if (prior?.fingerprint !== fingerprint || !prior?.result || typeof prior.result !== "object") {
    fail("already-exists", "LEGAL_ANNEX_IDEMPOTENCY_CONFLICT");
  }
  return { ...prior.result, idempotente: true };
}
function getNow(dependencies: Dependencies): Date {
  const now = (dependencies.now ?? (() => new Date()))();
  if (!(now instanceof Date) || !Number.isFinite(now.getTime())) fail("internal", "LEGAL_ANNEX_CLOCK_INVALID");
  return now;
}
async function requireFreshAdmin(request: Request, db: Firestore, dependencies: Dependencies) {
  if (!request.auth) fail("unauthenticated", "Autenticación requerida.");
  const uid = request.auth.uid;
  const authTime = request.auth.token.auth_time;
  if (typeof authTime !== "number" || !Number.isFinite(authTime)) fail("unauthenticated", "Autenticación requerida.");
  let user: UserRecordLike;
  try { user = await (dependencies.getUser ?? ((id) => getAuth().getUser(id)))(uid); }
  catch { fail("unauthenticated", "Autenticación requerida."); }
  const invalidAfter = user.tokensValidAfterTime ? Date.parse(user.tokensValidAfterTime) / 1000 : 0;
  if (user.disabled || !Number.isFinite(invalidAfter) || authTime <= invalidAfter) fail("unauthenticated", "Autenticación requerida.");
  // The legal annex is required to prepare or renew the release. Keep this
  // narrowly scoped endpoint available to an active tenant admin even when
  // stale legal acceptance would block the rest of the application.
  const tenant = await exigirTenantActivo(request, db, { excepcionLegal: "DOCUMENTOS" });
  if (tenant.rol !== "admin" || request.auth.token.rol !== "admin") fail("permission-denied", "Acceso denegado.");
  return { uid, empresaId: tenant.id };
}
function invalidarControlLegal(tx: Transaction, snapshot: DocumentSnapshot, actorUid: string, revisionFuente: number, timestamp: unknown) {
  if (!snapshot.exists) return;
  try {
    invalidarControlLegalPorCambioFuente({
      tx, controlRef: snapshot.ref, controlSnap: snapshot, timestamp, actorUid,
      fuente: "ANEXO_TENANT", revisionFuente,
    });
  } catch {
    fail("failed-precondition", "LEGAL_RELEASE_CONTROL_INVALID");
  }
}
function createAudit(db: Firestore, tx: any, input: {
  tipo: "ANEXO_LEGAL_TENANT_DECLARADO" | "ANEXO_LEGAL_TENANT_VERIFICADO" | "ANEXO_LEGAL_TENANT_REVOCADO";
  empresaId: string;
  uid: string;
  actorTipo: "ADMIN_TENANT" | "OPERADOR";
  facultad: FacultadPlataforma | null;
  commandId: string;
  revisionEsperada: number;
  revisionResultante: number;
  detalle: Record<string, unknown>;
}) {
  const event = crearObligacionAuditoria(db, tx, {
    tipo: input.tipo,
    resultado: "CONFIRMADO",
    actor: { tipo: input.actorTipo, uid: input.uid },
    facultad: input.facultad,
    comando: { id: input.commandId, tipo: input.tipo },
    agregado: { tipo: "ANEXO_LEGAL_TENANT", id: input.empresaId },
    empresaObjetivoId: input.empresaId,
    revision: { esperada: input.revisionEsperada, resultante: input.revisionResultante },
    correlacionId: input.commandId,
    causacionId: null,
    motivo: { codigo: input.tipo, resumen: null },
    detalle: input.detalle,
  });
  return event.obligacionId;
}
function emitAudit(db: Firestore, obligationId: string) {
  return emitirObligacionAuditoria(db, obligationId).catch(() => undefined);
}

export async function consultarDeclaracionAnexoTenant(request: Request, dependencies: Dependencies = {}) {
  const store = dependencies.db ?? getFirestore();
  const { empresaId, uid } = await requireFreshAdmin(request, store, dependencies);
  const snapshot = await store.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(empresaId).get();
  if (!snapshot.exists) return { disponible: false, empresaId, revision: 0, estado: "NO_DECLARADA" };
  const value = snapshot.data()!;
  if (value.empresaId !== empresaId || !Number.isSafeInteger(value.revision) || !["PENDIENTE_VERIFICACION", "VERIFICADO", "REVOCADO"].includes(value.estado)) {
    fail("data-loss", "LEGAL_ANNEX_DECLARATION_CORRUPT");
  }
  return {
    disponible: true, empresaId, revision: value.revision, estado: value.estado,
    declaradaPorUid: value.declaradaPorUid === uid ? uid : null,
    declaracion: value.declaracion ?? null,
    declaradaEn: typeof value.declaradaEn?.toDate === "function" ? value.declaradaEn.toDate().toISOString() : null,
    verificadaEn: typeof value.verificadaEn?.toDate === "function" ? value.verificadaEn.toDate().toISOString() : null,
    revisionAnexo: Number.isSafeInteger(value.revisionAnexo) ? value.revisionAnexo : null,
  };
}

export async function declararAnexoTenant(request: Request, dependencies: Dependencies = {}) {
  const db = dependencies.db ?? getFirestore();
  const now = getNow(dependencies);
  const parsed = parseDeclaration(request.data, now);
  const actor = await requireFreshAdmin(request, db, dependencies);
  const companyRef = db.collection("empresas").doc(actor.empresaId);
  const membershipRef = db.collection("membresias").doc(actor.empresaId + "_" + actor.uid);
  const declarationRef = db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(actor.empresaId);
  const annexRef = db.collection(TENANT_ANNEX_COLLECTION).doc(actor.empresaId);
  const releaseRef = db.collection("saas_legal_release_controls").doc(actor.empresaId);
  const commandRef = commandReference(db, actor.empresaId, parsed.requestId);
  const timestamp = (dependencies.serverTimestamp ?? (() => FieldValue.serverTimestamp()))();
  let obligationId = "";
  const result = await db.runTransaction(async (tx: any) => {
    const [companySnap, membershipSnap, declarationSnap, annexSnap, releaseSnap, commandSnap] = await Promise.all([
      tx.get(companyRef), tx.get(membershipRef), tx.get(declarationRef), tx.get(annexRef), tx.get(releaseRef), tx.get(commandRef),
    ]);
    const replay = commandReplay(commandSnap, parsed.fingerprint);
    if (replay) return replay;
    const membership = membershipSnap.data();
    if (!companySnap.exists || !["activa", "trial"].includes(companySnap.data()?.estado)
      || !membershipSnap.exists || membership?.empresaId !== actor.empresaId || membership?.uid !== actor.uid
      || membership?.rol !== "admin" || membership?.estado !== "activa" || membership?.activo !== true) {
      fail("permission-denied", "Acceso denegado.");
    }
    const current = declarationSnap.exists ? declarationSnap.data() : null;
    const currentRevision = current?.revision ?? 0;
    if (current && (current.empresaId !== actor.empresaId || !safeRevision(currentRevision))) fail("data-loss", "LEGAL_ANNEX_DECLARATION_CORRUPT");
    if (currentRevision !== parsed.expectedRevision) fail("failed-precondition", "LEGAL_ANNEX_REVISION_CONFLICT");
    const declarationRevision = currentRevision + 1;
    const currentAnnex = annexSnap.exists ? annexSnap.data() : null;
    const currentAnnexRevision = currentAnnex?.revision ?? 0;
    if (currentAnnex && (currentAnnex.empresaId !== actor.empresaId || !safeRevision(currentAnnexRevision))) fail("data-loss", "LEGAL_ANNEX_SOURCE_CORRUPT");
    const annexRevision = currentAnnexRevision + 1;
    const declarationVersionRef = declarationRef.collection("versions").doc(versionId(declarationRevision));
    const annexVersionRef = annexRef.collection("versions").doc(versionId(currentAnnexRevision));
    const [declarationVersionSnap, annexVersionSnap] = await Promise.all([
      tx.get(declarationVersionRef),
      currentAnnexRevision > 0 ? tx.get(annexVersionRef) : Promise.resolve(null),
    ]);
    if (declarationVersionSnap.exists) fail("data-loss", "LEGAL_ANNEX_VERSION_ALREADY_EXISTS");
    if (currentAnnexRevision > 0 && annexVersionSnap?.exists && annexVersionSnap.data()?.revision !== currentAnnexRevision) {
      fail("data-loss", "LEGAL_ANNEX_VERSION_CORRUPT");
    }
    const nowIso = now.toISOString();
    invalidarControlLegal(tx, releaseSnap, actor.uid, annexRevision, timestamp);
    const declarationRecord = {
      schemaVersion: 1, empresaId: actor.empresaId, revision: declarationRevision,
      estado: "PENDIENTE_VERIFICACION", declaracion: parsed.declaration,
      declaradaPorUid: actor.uid, declaradaEn: timestamp, verificadaPorUid: null, verificadaEn: null,
      revisionAnexo: annexRevision, requestId: parsed.requestId,
    };
    tx.create(declarationVersionRef, { ...declarationRecord, creadaEn: timestamp });
    tx.set(declarationRef, declarationRecord);
    if (currentAnnexRevision > 0 && !annexVersionSnap?.exists) {
      tx.create(annexVersionRef, {
        schemaVersion: 1, empresaId: actor.empresaId, revision: currentAnnexRevision,
        estadoAnterior: currentAnnex?.estado ?? "DESCONOCIDO", record: currentAnnex, archivadaEn: timestamp,
      });
    }
    tx.set(annexRef, { schemaVersion: 1, empresaId: actor.empresaId, revision: annexRevision, estado: "PENDIENTE_VERIFICACION", declaracionRevision: declarationRevision });
    obligationId = createAudit(db, tx, {
      tipo: "ANEXO_LEGAL_TENANT_DECLARADO", empresaId: actor.empresaId, uid: actor.uid,
      actorTipo: "ADMIN_TENANT", facultad: null, commandId: parsed.requestId,
      revisionEsperada: currentAnnexRevision, revisionResultante: annexRevision,
      detalle: { estado: "PENDIENTE_VERIFICACION", declaracionRevision: declarationRevision },
    });
    const response = { empresaId: actor.empresaId, revision: declarationRevision, revisionAnexo: annexRevision, estado: "PENDIENTE_VERIFICACION", idempotente: false };
    tx.create(commandRef, { schemaVersion: 1, fingerprint: parsed.fingerprint, result: response, creadoEn: timestamp });
    return response;
  });
  if (!result.idempotente && obligationId) await emitAudit(db, obligationId);
  return result;
}

export async function listarDeclaracionesAnexoPendientes(db: Firestore, uid: string, token: TokenPlataforma) {
  await autorizarPlataforma(db, uid, token, LEGAL_ANNEX_VERIFY_FACULTY);
  const query = await db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION)
    .where("estado", "in", ["PENDIENTE_VERIFICACION", "VERIFICADO"]).limit(100).get();
  return query.docs.map((doc) => {
    const value = doc.data();
    if (value.empresaId !== doc.id || !Number.isSafeInteger(value.revision)
      || !["PENDIENTE_VERIFICACION", "VERIFICADO"].includes(value.estado) || !isRecord(value.declaracion)) return null;
    const perfil = isRecord(value.declaracion.perfil) ? value.declaracion.perfil : {};
    return {
      empresaId: doc.id, revision: value.revision, revisionAnexo: value.revisionAnexo ?? null,
      estado: value.estado,
      declaradaPorUid: value.declaradaPorUid,
      declaracion: value.declaracion,
      nombreComercial: typeof perfil.nombreComercial === "string" ? perfil.nombreComercial : "",
      tipoPersona: typeof perfil.tipoPersona === "string" ? perfil.tipoPersona : "",
      declaradaEn: typeof value.declaradaEn?.toDate === "function" ? value.declaradaEn.toDate().toISOString() : null,
    };
  }).filter(Boolean);
}

export async function verificarAnexoTenant(db: Firestore, uid: string, token: TokenPlataforma, raw: unknown, dependencies: Dependencies = {}) {
  const parsed = parseVerification(raw);
  await autorizarPlataforma(db, uid, token, LEGAL_ANNEX_VERIFY_FACULTY);
  const projectId = dependencies.projectId ?? process.env.GCLOUD_PROJECT ?? process.env.GCP_PROJECT;
  if (!projectId || !ID.test(projectId)) fail("failed-precondition", "LEGAL_PROJECT_ID_UNAVAILABLE");
  const companyRef = db.collection("empresas").doc(parsed.empresaId);
  const declarationRef = db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(parsed.empresaId);
  const annexRef = db.collection(TENANT_ANNEX_COLLECTION).doc(parsed.empresaId);
  const authorityRef = db.collection(EXPORT_CONTACT_AUTHORITY_COLLECTION).doc(parsed.empresaId);
  const designationRef = db.collection(EXPORT_CONTACT_DESIGNATION_COLLECTION).doc(parsed.empresaId);
  const releaseRef = db.collection("saas_legal_release_controls").doc(parsed.empresaId);
  const commandRef = commandReference(db, parsed.empresaId, parsed.requestId);
  let obligationId = "";
  const result = await db.runTransaction(async (tx: any) => {
    await autorizarPlataforma(db, uid, token, LEGAL_ANNEX_VERIFY_FACULTY, tx);
    const [companySnap, declarationSnap, annexSnap, authoritySnap, designationSnap, releaseSnap, commandSnap] = await Promise.all([
      tx.get(companyRef), tx.get(declarationRef), tx.get(annexRef), tx.get(authorityRef), tx.get(designationRef), tx.get(releaseRef), tx.get(commandRef),
    ]);
    const replay = commandReplay(commandSnap, parsed.fingerprint);
    if (replay) return replay;
    const declarationRecord = declarationSnap.data();
    if (!companySnap.exists || !["activa", "trial"].includes(companySnap.data()?.estado)
      || !declarationSnap.exists || declarationRecord?.empresaId !== parsed.empresaId
      || declarationRecord.estado !== "PENDIENTE_VERIFICACION" || declarationRecord.revision !== parsed.expectedRevision
      || declarationRecord.declaradaPorUid === uid || !isRecord(declarationRecord.declaracion)) {
      fail("failed-precondition", "LEGAL_ANNEX_NOT_VERIFIABLE");
    }
    const contract = await (dependencies.readCurrentContract ?? ((transaction, empresaId) => leerContratoVigenteEnTransaccion(db, transaction, empresaId)))(tx, parsed.empresaId);
    if (!contract) fail("failed-precondition", "LEGAL_CURRENT_CONTRACT_NOT_VERIFIABLE");
    const annexCurrent = annexSnap.exists ? annexSnap.data() : null;
    if (!annexCurrent || annexCurrent.estado !== "PENDIENTE_VERIFICACION" || !safeRevision(annexCurrent.revision)) {
      fail("failed-precondition", "LEGAL_ANNEX_SOURCE_NOT_PENDING");
    }
    if (declarationRecord.revisionAnexo !== annexCurrent.revision
      || annexCurrent.declaracionRevision !== declarationRecord.revision) {
      fail("data-loss", "LEGAL_ANNEX_SOURCE_MISMATCH");
    }
    const currentAnnexRevision = annexCurrent.revision as number;
    const nextAnnexRevision = currentAnnexRevision + 1;
    const archiveRef = annexRef.collection("versions").doc(versionId(currentAnnexRevision));
    const nextVersionRef = annexRef.collection("versions").doc(versionId(nextAnnexRevision));
    const [archiveSnap, nextVersionSnap] = await Promise.all([tx.get(archiveRef), tx.get(nextVersionRef)]);
    if (nextVersionSnap.exists) fail("data-loss", "LEGAL_ANNEX_VERSION_ALREADY_EXISTS");
    if (archiveSnap.exists && archiveSnap.data()?.revision !== currentAnnexRevision) fail("data-loss", "LEGAL_ANNEX_VERSION_CORRUPT");
    const now = getNow(dependencies);
    const nowIso = now.toISOString();
    const authority = authoritySnap.exists ? authoritySnap.data() : null;
    const designation = designationSnap.exists ? designationSnap.data() : null;
    const verifiedAuthority = authority && designation && validarAutoridadContacto(authority, projectId, parsed.empresaId)
      && validarDesignacionContactoActiva(designation, {
        projectId, empresaId: parsed.empresaId, contactId: authority.contacto.id, channel: authority.contacto.canal,
        designationRef: authority.contacto.designacionRef, designationAt: authority.contacto.designadoEn,
        designationVersion: authority.contacto.designacionVersion,
      }) ? authority : null;
    if (!verifiedAuthority) fail("failed-precondition", "LEGAL_ANNEX_CONTACT_AUTHORITY_UNVERIFIED");
    const declared = declarationRecord.declaracion as Declaration;
    if (declared.perfil.nombreComercial !== parsed.verification.nombreComercialVerificado
      || declared.perfil.tipoPersona !== parsed.verification.tipoPersonaVerificada) {
      fail("failed-precondition", "LEGAL_ANNEX_IDENTITY_MISMATCH");
    }
    if (declared.representante.referenciaDesignacion !== parsed.verification.referenciaRepresentacion
      || declared.representante.designadoEn !== parsed.verification.fechaRepresentacionVerificada) {
      fail("failed-precondition", "LEGAL_ANNEX_REPRESENTATION_MISMATCH");
    }
    const providerEntries = parsed.verification.subencargados;
    const registryHash = sha256SubencargadosRegistry(providerEntries);
    const annexRecord = {
      schemaVersion: 1, empresaId: parsed.empresaId, revision: nextAnnexRevision,
      declaracionRevision: declarationRecord.revision, estado: "VERIFICADO",
      perfil: {
        referenciaVerificacion: parsed.verification.referenciaIdentidad,
        nombreComercial: declared.perfil.nombreComercial, tipoPersona: declared.perfil.tipoPersona,
        estado: "VERIFICADO", verificadoEn: nowIso,
      },
      representante: {
        referenciaDesignacion: parsed.verification.referenciaRepresentacion,
        estado: "VERIFICADO", designadoEn: declared.representante.designadoEn,
      },
      capacidades: [...contract.snapshot.capacidades],
      instrucciones: {
        referencia: declared.instrucciones.referencia, estado: "CONFIRMADAS",
        confirmadasPorAdmin: declarationRecord.declaradaPorUid, confirmadasEn: nowIso,
        titulares: declared.instrucciones.titulares, categoriasDatos: declared.instrucciones.categoriasDatos,
        finalidades: declared.instrucciones.finalidades, instruccionSalida: declared.instrucciones.instruccionSalida,
      },
      subencargados: {
        estadoRegistro: "VERIFICADO", versionRegistro: parsed.verification.versionRegistroSubencargados,
        sha256Registro: registryHash, verificadoEn: nowIso,
        entradas: providerEntries.map((entry) => ({ ...entry, estado: "VERIFICADO" })),
      },
      conservacion: {
        estado: "VERIFICADO", version: parsed.verification.conservacion.version,
        sha256: parsed.verification.conservacion.sha256,
        respaldoRef: parsed.verification.conservacion.respaldoRef, verificadoEn: nowIso,
      },
      seguridad: {
        estado: "VERIFICADO", version: parsed.verification.seguridad.version,
        sha256: parsed.verification.seguridad.sha256,
        controlesRef: parsed.verification.seguridad.controlesRef, verificadoEn: nowIso,
      },
    };
    const snapshot = crearSnapshotAnexoTenant({
      empresaId: parsed.empresaId, projectId, authority: verifiedAuthority,
      annexRecord, capacidadesContrato: contract.snapshot.capacidades,
    });
    if (!snapshot.disponible) fail("failed-precondition", "LEGAL_ANNEX_INCOMPLETE");
    const timestamp = (dependencies.serverTimestamp ?? (() => FieldValue.serverTimestamp()))();
    invalidarControlLegal(tx, releaseSnap, uid, nextAnnexRevision, timestamp);
    if (!archiveSnap.exists) tx.create(archiveRef, {
      schemaVersion: 1, empresaId: parsed.empresaId, revision: currentAnnexRevision,
      estadoAnterior: "PENDIENTE_VERIFICACION", record: annexCurrent, archivadaEn: timestamp,
    });
    tx.create(nextVersionRef, {
      schemaVersion: 1, empresaId: parsed.empresaId, revision: nextAnnexRevision,
      estadoAnterior: "VERIFICADO", record: annexRecord, sha256: snapshot.sha256, archivadaEn: timestamp,
    });
    tx.set(annexRef, annexRecord);
    tx.update(declarationRef, {
      estado: "VERIFICADO", verificadaPorUid: uid, verificadaEn: timestamp,
      revisionAnexo: nextAnnexRevision,
      verificacion: {
        referenciaIdentidad: parsed.verification.referenciaIdentidad,
        fuenteIdentidad: parsed.verification.fuenteIdentidad,
        referenciaRepresentacion: parsed.verification.referenciaRepresentacion,
        fuenteRepresentacion: parsed.verification.fuenteRepresentacion,
        proveedorSha256: registryHash,
      },
    });
    obligationId = createAudit(db, tx, {
      tipo: "ANEXO_LEGAL_TENANT_VERIFICADO", empresaId: parsed.empresaId, uid,
      actorTipo: "OPERADOR", facultad: LEGAL_ANNEX_VERIFY_FACULTY, commandId: parsed.requestId,
      revisionEsperada: currentAnnexRevision, revisionResultante: nextAnnexRevision,
      detalle: { estado: "VERIFICADO", revisionDeclaracion: parsed.expectedRevision, sha256Anexo: snapshot.sha256 },
    });
    const response = {
      empresaId: parsed.empresaId, revisionDeclaracion: parsed.expectedRevision,
      revisionAnexo: nextAnnexRevision, sha256Anexo: snapshot.sha256, estado: "VERIFICADO", idempotente: false,
    };
    tx.create(commandRef, { schemaVersion: 1, fingerprint: parsed.fingerprint, result: response, creadoEn: timestamp });
    return response;
  });
  if (!result.idempotente && obligationId) await emitAudit(db, obligationId);
  return result;
}

export async function revocarVerificacionAnexoTenant(db: Firestore, uid: string, token: TokenPlataforma, raw: unknown, dependencies: Dependencies = {}) {
  if (!isRecord(raw) || !onlyKeys(raw, ["requestId", "empresaId", "expectedRevision", "motivoCodigo"])
    || typeof raw.requestId !== "string" || !UUID.test(raw.requestId)
    || typeof raw.empresaId !== "string" || !ID.test(raw.empresaId)
    || !safeRevision(raw.expectedRevision)
    || !["FUENTE_INVALIDA", "INSTRUCCION_REEMPLAZADA", "VERIFICACION_CORREGIDA"].includes(String(raw.motivoCodigo))) {
    fail("invalid-argument", "LEGAL_ANNEX_REVOCATION_INVALID");
  }
  const requestId = raw.requestId as string;
  const companyId = raw.empresaId as string;
  const expectedRevision = raw.expectedRevision as number;
  const reasonCode = raw.motivoCodigo as "FUENTE_INVALIDA" | "INSTRUCCION_REEMPLAZADA" | "VERIFICACION_CORREGIDA";
  await autorizarPlataforma(db, uid, token, LEGAL_ANNEX_VERIFY_FACULTY);
  const declarationRef = db.collection(TENANT_ANNEX_DECLARATIONS_COLLECTION).doc(companyId);
  const annexRef = db.collection(TENANT_ANNEX_COLLECTION).doc(companyId);
  const releaseRef = db.collection("saas_legal_release_controls").doc(companyId);
  const commandRef = commandReference(db, companyId, requestId);
  const fingerprint = createHash("sha256").update(JSON.stringify({
    requestId, empresaId: companyId, expectedRevision, motivoCodigo: reasonCode,
  }), "utf8").digest("hex");
  let obligationId = "";
  const result = await db.runTransaction(async (tx: any) => {
    await autorizarPlataforma(db, uid, token, LEGAL_ANNEX_VERIFY_FACULTY, tx);
    const [companySnap, declarationSnap, annexSnap, releaseSnap, commandSnap] = await Promise.all([
      tx.get(db.collection("empresas").doc(companyId)), tx.get(declarationRef), tx.get(annexRef), tx.get(releaseRef), tx.get(commandRef),
    ]);
    const replay = commandReplay(commandSnap, fingerprint);
    if (replay) return replay;
    const declaration = declarationSnap.data();
    const annex = annexSnap.data();
    if (!companySnap.exists || !declarationSnap.exists || declaration.empresaId !== companyId
      || declaration.estado !== "VERIFICADO" || !annexSnap.exists || annex.empresaId !== companyId
      || annex.estado !== "VERIFICADO" || annex.revision !== expectedRevision) fail("failed-precondition", "LEGAL_ANNEX_NOT_REVOCABLE");
    if (declaration.revisionAnexo !== annex.revision || annex.declaracionRevision !== declaration.revision) {
      fail("data-loss", "LEGAL_ANNEX_SOURCE_MISMATCH");
    }
    const nextRevision = annex.revision + 1;
    const archiveRef = annexRef.collection("versions").doc(versionId(annex.revision));
    const nextVersionRef = annexRef.collection("versions").doc(versionId(nextRevision));
    const [archiveSnap, nextVersionSnap] = await Promise.all([tx.get(archiveRef), tx.get(nextVersionRef)]);
    if (nextVersionSnap.exists) fail("data-loss", "LEGAL_ANNEX_VERSION_ALREADY_EXISTS");
    const now = getNow(dependencies);
    const nowIso = now.toISOString();
    const timestamp = (dependencies.serverTimestamp ?? (() => FieldValue.serverTimestamp()))();
    invalidarControlLegal(tx, releaseSnap, uid, nextRevision, timestamp);
    if (!archiveSnap.exists) tx.create(archiveRef, {
      schemaVersion: 1, empresaId: companyId, revision: annex.revision,
      estadoAnterior: "VERIFICADO", record: annex, archivadaEn: timestamp,
    });
    tx.create(nextVersionRef, {
      schemaVersion: 1, empresaId: companyId, revision: nextRevision,
      estadoAnterior: "REVOCADO", revocadoPorUid: uid, motivoCodigo: reasonCode,
      record: { schemaVersion: 1, empresaId: companyId, revision: nextRevision, estado: "REVOCADO" },
      archivadaEn: timestamp,
    });
    tx.set(annexRef, {
      schemaVersion: 1, empresaId: companyId, revision: nextRevision,
      declaracionRevision: declaration.revision, estado: "REVOCADO",
    });
    tx.update(declarationRef, { estado: "REVOCADO", revocadaPorUid: uid, revocadaEn: timestamp, revisionAnexo: nextRevision });
    obligationId = createAudit(db, tx, {
      tipo: "ANEXO_LEGAL_TENANT_REVOCADO", empresaId: companyId, uid, actorTipo: "OPERADOR",
      facultad: LEGAL_ANNEX_VERIFY_FACULTY, commandId: requestId,
      revisionEsperada: annex.revision, revisionResultante: nextRevision,
      detalle: { estado: "REVOCADO", motivoCodigo: reasonCode },
    });
    const response = { empresaId: companyId, revisionAnexo: nextRevision, estado: "REVOCADO", idempotente: false };
    tx.create(commandRef, { schemaVersion: 1, fingerprint, result: response, creadoEn: timestamp });
    return response;
  });
  if (!result.idempotente && obligationId) await emitAudit(db, obligationId);
  return result;
}
