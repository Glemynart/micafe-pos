import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";
import { FieldValue, Timestamp, type Firestore, type Transaction } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import { autorizarPlataforma, type TokenPlataforma } from "../platform/authorization";
import { fechaBogota } from "./privacy-calendar";
import { registrarConsultaPrivacidadEnTransaccion } from "./privacy-inquiries";
import { registrarReclamoPrivacidadEnTransaccion } from "./privacy-claims";

export const ENTRADAS_PUBLICAS_COLLECTION = "privacidad_entradas_publicas";
export const CUOTAS_ENTRADA_COLLECTION = "privacidad_entrada_cuotas";
export const FACULTAD_ENTRADAS_PUBLICAS = "PRIVACIDAD_ENTRADAS_PUBLICAS_TRAMITAR" as const;

const WINDOW_MS = 15 * 60_000;
const QUOTA_EXPIRY_MS = 24 * 60 * 60_000;
const MAX_ORIGIN_SUBMISSIONS = 5;
const MAX_GLOBAL_SUBMISSIONS = 100;
const MAX_ORIGIN_LOOKUPS = 20;
const MAX_GLOBAL_LOOKUPS = 500;
const MAX_PAGE_SIZE = 50;
const FOLIO_RE = /^DPS-[A-F0-9]{48}$/;
const HEX_32_RE = /^[a-f0-9]{32}$/i;
const HEX_64_RE = /^[a-f0-9]{64}$/i;
const ID_RE = /^[A-Za-z0-9_-]{1,120}$/;

type IntakeKind = "CONSULTA" | "RECLAMO";
type IntakeStatus = "RECIBIDA_PENDIENTE_VERIFICACION" | "SUBSANACION_SOLICITADA" | "PROMOVIDA";
type Actor = { uid: string; token: TokenPlataforma };
export type IntakeSecurity = {
  hmacSecret: string;
  trustedOrigin: string | null;
  now?: () => number;
};

function unavailable(code = "PRIVACIDAD_ENTRADA_NO_DISPONIBLE"): never {
  throw new HttpsError("failed-precondition", code);
}

function inputInvalid(): never {
  throw new HttpsError("invalid-argument", "PRIVACIDAD_ENTRADA_INVALIDA");
}

function denied(): never {
  throw new HttpsError("permission-denied", "PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
}

function secretKey(value: string): Buffer {
  if (typeof value !== "string" || Buffer.byteLength(value, "utf8") < 32) return unavailable();
  return Buffer.from(value, "utf8");
}

function hmac(key: Buffer, value: string): string {
  return createHmac("sha256", key).update(value, "utf8").digest("hex");
}

function sameHex(left: unknown, right: string): boolean {
  if (typeof left !== "string" || !HEX_64_RE.test(left) || !HEX_64_RE.test(right)) return false;
  return timingSafeEqual(Buffer.from(left, "hex"), Buffer.from(right, "hex"));
}

function record(value: unknown): Record<string, unknown> {
  return value && typeof value === "object" && !Array.isArray(value) ? value as Record<string, unknown> : inputInvalid();
}

function exactKeys(value: Record<string, unknown>, allowed: readonly string[]): void {
  if (Object.keys(value).some(key => !allowed.includes(key))) inputInvalid();
}

function boundedText(value: unknown, max: number, required = true): string | undefined {
  if (value === undefined && !required) return undefined;
  if (typeof value !== "string" || value.trim().length < (required ? 1 : 0) || value.trim().length > max) inputInvalid();
  return value.trim();
}

function validateSecurity(config: IntakeSecurity): { key: Buffer; now: number; origin: string } {
  const key = secretKey(config.hmacSecret);
  const origin = config.trustedOrigin?.trim();
  if (!origin || origin.length > 64) unavailable("PRIVACIDAD_ENTRADA_ORIGEN_NO_DISPONIBLE");
  return { key, now: config.now?.() ?? Date.now(), origin };
}

function normalizeSubmit(input: unknown) {
  const data = record(input);
  exactKeys(data, ["submissionKey", "accessSecret", "solicitante", "titularNombre", "negocioRelacionado", "tipo", "motivo", "descripcion", "honeypot"]);
  if (typeof data.submissionKey !== "string" || !HEX_32_RE.test(data.submissionKey)
    || typeof data.accessSecret !== "string" || !HEX_64_RE.test(data.accessSecret)
    || (data.tipo !== "CONSULTA" && data.tipo !== "RECLAMO")
    || !["ACCESO", "CORRECCION", "ACTUALIZACION", "SUPRESION", "TRATAMIENTO", "OTRO"].includes(String(data.motivo))) inputInvalid();
  const solicitante = record(data.solicitante);
  exactKeys(solicitante, ["nombre", "medioRespuesta", "contacto"]);
  const nombre = boundedText(solicitante.nombre, 120)!;
  const medioRespuesta = solicitante.medioRespuesta;
  if (medioRespuesta !== "EMAIL" && medioRespuesta !== "TELEFONO") inputInvalid();
  const contacto = boundedText(solicitante.contacto, 254)!;
  if (medioRespuesta === "EMAIL" && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(contacto)) inputInvalid();
  if (medioRespuesta === "TELEFONO" && !/^[+0-9().\s-]{7,30}$/.test(contacto)) inputInvalid();
  const titularNombre = boundedText(data.titularNombre, 120, false);
  const negocioRelacionado = boundedText(data.negocioRelacionado, 160, false);
  const descripcion = boundedText(data.descripcion, 3000)!;
  const honeypot = boundedText(data.honeypot, 200, false) ?? "";
  return {
    submissionKey: data.submissionKey.toLowerCase(), accessSecret: data.accessSecret.toLowerCase(),
    solicitante: { nombre, medioRespuesta, contacto }, titularNombre, negocioRelacionado,
    tipo: data.tipo as IntakeKind, motivo: data.motivo as string, descripcion, honeypot,
  };
}

function windowKey(key: Buffer, action: "SUBMIT" | "LOOKUP", scope: string, now: number): string {
  const bucket = Math.floor(now / WINDOW_MS);
  return hmac(key, "quota:" + action + ":" + bucket + ":" + scope);
}

async function takeQuota(
  db: Firestore, tx: Transaction, key: Buffer, action: "SUBMIT" | "LOOKUP", origin: string, now: number,
): Promise<{ allowed: boolean; consume: () => void }> {
  const originHash = hmac(key, "origin:" + origin);
  const originId = windowKey(key, action, originHash, now);
  const globalId = windowKey(key, action, "global", now);
  const originRef = db.collection(CUOTAS_ENTRADA_COLLECTION).doc(originId);
  const globalRef = db.collection(CUOTAS_ENTRADA_COLLECTION).doc(globalId);
  const [originSnap, globalSnap] = await Promise.all([tx.get(originRef), tx.get(globalRef)]);
  const originLimit = action === "SUBMIT" ? MAX_ORIGIN_SUBMISSIONS : MAX_ORIGIN_LOOKUPS;
  const globalLimit = action === "SUBMIT" ? MAX_GLOBAL_SUBMISSIONS : MAX_GLOBAL_LOOKUPS;
  const originCount = originSnap.get("expiresAt") instanceof Timestamp
    && originSnap.get("expiresAt").toMillis() > now ? Number(originSnap.get("count") ?? 0) : 0;
  const globalCount = globalSnap.get("expiresAt") instanceof Timestamp
    && globalSnap.get("expiresAt").toMillis() > now ? Number(globalSnap.get("count") ?? 0) : 0;
  if (!Number.isSafeInteger(originCount) || !Number.isSafeInteger(globalCount)) unavailable();
  if (originCount >= originLimit || globalCount >= globalLimit) return { allowed: false, consume: () => undefined };
  const expiresAt = Timestamp.fromMillis((Math.floor(now / WINDOW_MS) + 1) * WINDOW_MS + QUOTA_EXPIRY_MS);
  return { allowed: true, consume: () => {
    tx.set(originRef, { count: originCount + 1, expiresAt, updatedAt: FieldValue.serverTimestamp() });
    tx.set(globalRef, { count: globalCount + 1, expiresAt, updatedAt: FieldValue.serverTimestamp() });
  } };
}

function publicState(status: IntakeStatus) {
  if (status === "PROMOVIDA") return { estado: "EN_TRAMITE", siguientePaso: "La solicitud fue remitida al trámite correspondiente." };
  if (status === "SUBSANACION_SOLICITADA") return { estado: "REQUIERE_INFORMACION", siguientePaso: "Use el canal oficial del negocio para aportar la información solicitada." };
  return { estado: "RECIBIDA", siguientePaso: "Conserve el folio y el secreto para consultar el estado." };
}

function utcIso(value: unknown): string | null {
  return value instanceof Timestamp ? value.toDate().toISOString() : null;
}

/** Anonymous intake. The document is created only after origin, schema, honeypot and quotas pass. */
export async function submitPublicPrivacyIntake(db: Firestore, config: IntakeSecurity, input: unknown) {
  const security = validateSecurity(config);
  const data = normalizeSubmit(input);
  return db.runTransaction(async tx => {
    const quota = await takeQuota(db, tx, security.key, "SUBMIT", security.origin, security.now);
    if (!quota.allowed) throw new HttpsError("resource-exhausted", "PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
    if (data.honeypot) {
      quota.consume();
      return { accepted: true, receipt: null } as const;
    }
    const submissionId = hmac(security.key, "submission:" + data.submissionKey);
    const ref = db.collection(ENTRADAS_PUBLICAS_COLLECTION).doc(submissionId);
    const existing = (await tx.get(ref)).data();
    const fingerprint = hmac(security.key, "payload:" + JSON.stringify({
      solicitante: data.solicitante, titularNombre: data.titularNombre ?? null,
      negocioRelacionado: data.negocioRelacionado ?? null, tipo: data.tipo,
      motivo: data.motivo, descripcion: data.descripcion,
    }));
    const accessSecretHash = hmac(security.key, "access:" + data.accessSecret);
    if (existing) {
      if (!sameHex(existing.submissionKeyHash, submissionId) || !sameHex(existing.payloadHmac, fingerprint)
        || !sameHex(existing.accessSecretHmac, accessSecretHash)) {
        throw new HttpsError("already-exists", "PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
      }
      quota.consume();
      const state = publicState(existing.estado as IntakeStatus);
      return { accepted: true, receipt: {
        folio: existing.folio as string, receivedAt: utcIso(existing.receivedAt), receivedDate: existing.receivedDate as string,
        ...state, accessSecret: data.accessSecret,
      } } as const;
    }
    const folio = "DPS-" + randomBytes(24).toString("hex").toUpperCase();
    const receivedAt = Timestamp.fromMillis(security.now);
    const status: IntakeStatus = "RECIBIDA_PENDIENTE_VERIFICACION";
    quota.consume();
    tx.create(ref, {
      folio, submissionKeyHash: submissionId, payloadHmac: fingerprint, accessSecretHmac: accessSecretHash,
      solicitante: data.solicitante, ...(data.titularNombre ? { titularNombre: data.titularNombre } : {}),
      ...(data.negocioRelacionado ? { negocioRelacionado: data.negocioRelacionado } : {}),
      tipo: data.tipo, motivo: data.motivo, descripcion: data.descripcion,
      receivedAt, receivedDate: fechaBogota(receivedAt.toMillis()), estado: status,
      createdAt: FieldValue.serverTimestamp(),
    });
    const state = publicState(status);
    return { accepted: true, receipt: {
      folio, receivedAt: receivedAt.toDate().toISOString(), receivedDate: fechaBogota(receivedAt.toMillis()),
      ...state, accessSecret: data.accessSecret,
    } } as const;
  });
}

/** Public lookup reveals only generalized progress after a folio+secret match. */
export async function lookupPublicPrivacyIntake(db: Firestore, config: IntakeSecurity, input: unknown) {
  const security = validateSecurity(config);
  const data = record(input);
  exactKeys(data, ["folio", "accessSecret"]);
  const folio = typeof data.folio === "string" ? data.folio.trim().toUpperCase() : "";
  const accessSecret = typeof data.accessSecret === "string" ? data.accessSecret.toLowerCase() : "";
  if (!FOLIO_RE.test(folio) || !HEX_64_RE.test(accessSecret)) inputInvalid();
  return db.runTransaction(async tx => {
    const quota = await takeQuota(db, tx, security.key, "LOOKUP", security.origin, security.now);
    if (!quota.allowed) throw new HttpsError("resource-exhausted", "PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
    const matches = await tx.get(db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", folio).limit(1));
    const entry = matches.docs[0]?.data();
    const expected = hmac(security.key, "access:" + accessSecret);
    const valid = entry ? sameHex(entry.accessSecretHmac, expected) : sameHex(hmac(security.key, "dummy"), expected);
    quota.consume();
    if (!entry || !valid) return { encontrado: false } as const;
    const state = publicState(entry.estado as IntakeStatus);
    return { encontrado: true, folio, receivedAt: utcIso(entry.receivedAt), receivedDate: entry.receivedDate as string, ...state } as const;
  });
}

function normalizeFolio(value: unknown): string {
  if (typeof value !== "string" || !FOLIO_RE.test(value.trim().toUpperCase())) inputInvalid();
  return value.trim().toUpperCase();
}

function normalizeCommandId(value: unknown): string {
  if (typeof value !== "string" || !ID_RE.test(value)) inputInvalid();
  return value;
}

function actionFingerprint(input: Record<string, unknown>, key: Buffer): string {
  const publicPayload = Object.fromEntries(Object.entries(input).filter(([field]) => !["accion", "folio", "commandId"].includes(field)));
  return hmac(key, "promotion:" + JSON.stringify(publicPayload));
}

function toPublicQueueItem(data: FirebaseFirestore.DocumentData) {
  return {
    folio: data.folio as string, tipo: data.tipo as IntakeKind, motivo: data.motivo as string,
    solicitante: data.solicitante as { nombre: string; medioRespuesta: string; contacto: string },
    titularNombre: (data.titularNombre as string | undefined) ?? null,
    negocioRelacionado: (data.negocioRelacionado as string | undefined) ?? null,
    descripcion: data.descripcion as string, estado: data.estado as IntakeStatus,
    receivedAt: utcIso(data.receivedAt), receivedDate: data.receivedDate as string,
    assignedToUid: (data.assignedToUid as string | undefined) ?? null,
    caseId: (data.caseId as string | undefined) ?? null,
  };
}

/** Backoffice only. Queue authority is separate from both inquiry and claim authority. */
export async function tramitarEntradaPublicaPrivacidad(db: Firestore, actor: Actor, input: unknown, hmacSecret: string) {
  const data = record(input);
  const action = data.accion;
  const key = secretKey(hmacSecret);
  if (action === "LISTAR_PENDIENTES") {
    exactKeys(data, ["accion", "limite", "cursor"]);
    const limit = data.limite === undefined ? 30 : data.limite;
    if (typeof limit !== "number" || !Number.isInteger(limit) || limit < 1 || limit > MAX_PAGE_SIZE) inputInvalid();
    return db.runTransaction(async tx => {
      await autorizarPlataforma(db, actor.uid, actor.token, FACULTAD_ENTRADAS_PUBLICAS, tx);
      let query = db.collection(ENTRADAS_PUBLICAS_COLLECTION)
        .where("estado", "in", ["RECIBIDA_PENDIENTE_VERIFICACION", "SUBSANACION_SOLICITADA"])
        .orderBy("receivedAt", "asc").limit(limit + 1);
      if (data.cursor !== undefined) {
        const cursorFolio = normalizeFolio(data.cursor);
        const cursor = await tx.get(db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", cursorFolio).limit(1));
        if (!cursor.empty) query = query.startAfter(cursor.docs[0]!);
      }
      const result = await tx.get(query);
      const items = result.docs.slice(0, limit).map(doc => toPublicQueueItem(doc.data()));
      return { items, siguienteCursor: result.docs.length > limit ? items.at(-1)?.folio ?? null : null };
    });
  }

  if (action === "CONSULTAR") {
    exactKeys(data, ["accion", "folio"]);
    const folio = normalizeFolio(data.folio);
    return db.runTransaction(async tx => {
      await autorizarPlataforma(db, actor.uid, actor.token, FACULTAD_ENTRADAS_PUBLICAS, tx);
      const result = await tx.get(db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", folio).limit(1));
      const doc = result.docs[0];
      if (!doc) return denied();
      return toPublicQueueItem(doc.data());
    });
  }

  if (!["ASIGNAR", "SOLICITAR_SUBSANACION", "PROMOVER"].includes(String(action))) inputInvalid();
  const folio = normalizeFolio(data.folio);
  const commandId = normalizeCommandId(data.commandId);
  const allowed = action === "ASIGNAR" ? ["accion", "folio", "commandId"]
    : action === "SOLICITAR_SUBSANACION" ? ["accion", "folio", "commandId", "referencia"]
      : ["accion", "folio", "commandId", "destino", "empresaId", "consecutivo", "clienteId", "completo", "motivo", "identidadRef", "instruccionRef", "trasladoRef", "subsanacionRecibida", "subsanacionRef", "verificacionConfirmada"];
  exactKeys(data, allowed);
  return db.runTransaction(async tx => {
    await autorizarPlataforma(db, actor.uid, actor.token, FACULTAD_ENTRADAS_PUBLICAS, tx);
    const found = await tx.get(db.collection(ENTRADAS_PUBLICAS_COLLECTION).where("folio", "==", folio).limit(1));
    const doc = found.docs[0];
    if (!doc) return denied();
    const entry = doc.data();
    const ref = doc.ref;
    const actionId = hmac(key, "action:" + folio + ":" + actor.uid + ":" + commandId);
    const actionRef = ref.collection("actuaciones").doc(actionId);
    const previousAction = (await tx.get(actionRef)).data();
    if (previousAction) {
      if (previousAction.accion !== action || previousAction.payloadHmac !== actionFingerprint(data, key)) {
        throw new HttpsError("already-exists", "PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
      }
      return { folio, estado: entry.estado as IntakeStatus, caseId: entry.caseId ?? null, idempotente: true };
    }
    if (action === "ASIGNAR") {
      if (!["RECIBIDA_PENDIENTE_VERIFICACION", "SUBSANACION_SOLICITADA"].includes(String(entry.estado))) {
        throw new HttpsError("failed-precondition", "PRIVACIDAD_ENTRADA_ESTADO_INVALIDO");
      }
      tx.update(ref, { assignedToUid: actor.uid, assignedAt: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      tx.create(actionRef, { accion: action, actorUid: actor.uid, registradoEn: FieldValue.serverTimestamp(), payloadHmac: actionFingerprint(data, key) });
      return { folio, estado: entry.estado as IntakeStatus, idempotente: false };
    }
    if (action === "SOLICITAR_SUBSANACION") {
      const referencia = boundedText(data.referencia, 120)!;
      if (!["RECIBIDA_PENDIENTE_VERIFICACION", "SUBSANACION_SOLICITADA"].includes(String(entry.estado))) {
        throw new HttpsError("failed-precondition", "PRIVACIDAD_ENTRADA_ESTADO_INVALIDO");
      }
      tx.update(ref, { estado: "SUBSANACION_SOLICITADA", subsanacionRef: referencia,
        subsanacionSolicitadaPorUid: actor.uid, subsanacionSolicitadaEn: FieldValue.serverTimestamp(), updatedAt: FieldValue.serverTimestamp() });
      tx.create(actionRef, { accion: action, actorUid: actor.uid, referencia, registradoEn: FieldValue.serverTimestamp(), payloadHmac: actionFingerprint(data, key) });
      return { folio, estado: "SUBSANACION_SOLICITADA", idempotente: false };
    }

    const promotionHash = actionFingerprint(data, key);
    if (entry.estado === "PROMOVIDA") {
      if (entry.promotionFingerprint !== promotionHash || entry.promotedByUid !== actor.uid) {
        throw new HttpsError("already-exists", "PRIVACIDAD_ENTRADA_NO_DISPONIBLE");
      }
      return { folio, estado: "PROMOVIDA", caseId: entry.caseId as string, idempotente: true };
    }
    if (!["RECIBIDA_PENDIENTE_VERIFICACION", "SUBSANACION_SOLICITADA"].includes(String(entry.estado))) {
      throw new HttpsError("failed-precondition", "PRIVACIDAD_ENTRADA_ESTADO_INVALIDO");
    }
    if (data.verificacionConfirmada !== true) inputInvalid();
    const empresaId = typeof data.empresaId === "string" && ID_RE.test(data.empresaId) ? data.empresaId : inputInvalid();
    const consecutivo = typeof data.consecutivo === "string" && ID_RE.test(data.consecutivo) ? data.consecutivo : inputInvalid();
    const identidadRef = typeof data.identidadRef === "string" && ID_RE.test(data.identidadRef) ? data.identidadRef : inputInvalid();
    const instruccionRef = typeof data.instruccionRef === "string" && ID_RE.test(data.instruccionRef) ? data.instruccionRef : inputInvalid();
    const recibido = entry.receivedDate as string;
    if (typeof recibido !== "string") return unavailable();
    const referralBase = { empresaId, consecutivo, recibido, identidadRef, instruccionRef, verificacionConfirmada: true as const };
    let result: { casoId: string; estado: string };
    if (entry.tipo === "CONSULTA" && data.destino === "CONSULTA") {
      result = await registrarConsultaPrivacidadEnTransaccion(db, actor, { accion: "REGISTRAR", ...referralBase }, tx, folio);
    } else if (entry.tipo === "RECLAMO" && data.destino === "RECLAMO") {
      const clienteId = typeof data.clienteId === "string" && ID_RE.test(data.clienteId) ? data.clienteId : inputInvalid();
      const trasladoRef = typeof data.trasladoRef === "string" && ID_RE.test(data.trasladoRef) ? data.trasladoRef : inputInvalid();
      const completo = boundedText(data.completo, 10)!;
      const motivo = boundedText(data.motivo, 500)!;
      const optional = { clienteId, trasladoRef, completo, motivo };
      const subsanacionRecibida = data.subsanacionRecibida === undefined ? undefined : boundedText(data.subsanacionRecibida, 10);
      const subsanacionRef = data.subsanacionRef === undefined ? undefined : boundedText(data.subsanacionRef, 120);
      if ((subsanacionRecibida === undefined) !== (subsanacionRef === undefined)) inputInvalid();
      result = await registrarReclamoPrivacidadEnTransaccion(db, actor, {
        accion: "REGISTRAR", ...referralBase, ...optional,
        ...(subsanacionRecibida ? { subsanacionRecibida, subsanacionRef } : {}),
      }, tx, folio);
    } else inputInvalid();
    tx.update(ref, { estado: "PROMOVIDA", caseId: result.casoId, promotedByUid: actor.uid,
      promotedAt: FieldValue.serverTimestamp(), promotionFingerprint: promotionHash, updatedAt: FieldValue.serverTimestamp() });
    tx.create(actionRef, { accion: action, actorUid: actor.uid, caseId: result.casoId,
      registradoEn: FieldValue.serverTimestamp(), payloadHmac: promotionHash });
    return { folio, estado: "PROMOVIDA", caseId: result.casoId, idempotente: false };
  });
}
