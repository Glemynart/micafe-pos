import { createHash, randomUUID } from "node:crypto";
import { FieldValue, type Firestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import { esFechaComercial } from "../../../lib/suscripciones/contrato";
import { autorizarPlataforma, type TokenPlataforma } from "../platform/authorization";
import { crearObligacionAuditoria, emitirObligacionAuditoria } from "../platform/audit";
import { validarEnvelope } from "../platform/validation";
import { LEGAL_RELEASE_CONTROL_COLLECTION, resolverExigibilidadLegalTenant, type EstadoExigibilidadLegal } from "./enforcement-functions";
import { BUNDLE_LEGAL_ACTUAL, type BundleLegal } from "./catalog";
import { aceptaBundle, documentosContratados, hashCondicionesComerciales, leerContratoVigenteEnTransaccion, leerSnapshotAnexoTenant, proyectarCondiciones } from "./handler";

const FACULTAD = "LEGAL_RELEASE_GOBERNAR" as const;
const TARGET_TENANT = "distribuidora-las-jimenez";
const COMANDOS = "saas_comandos";
type EstadoDestino = Extract<EstadoExigibilidadLegal, "PREPARACION" | "PAUSADA" | "EXIGIBLE">;

export type EntradaTransicionExigibilidadLegal = {
  commandId: unknown;
  idempotencyKey: unknown;
  correlationId: unknown;
  causationId: unknown;
  motivoCodigo: unknown;
  empresaId: unknown;
  destino: unknown;
  expectedRevision: unknown;
};

export type ResultadoTransicionExigibilidadLegal = {
  empresaId: string;
  estado: EstadoDestino;
  revision: number;
  bundleId: string | null;
  obligacionId: string;
  idempotente: boolean;
};

type Dependencies = {
  allowedTenantId?: string;
  projectId?: string;
  now?: () => Date;
  bundle?: BundleLegal;
};

export async function consultarExigibilidadLegalTenantSaas(
  db: Firestore,
  actorUid: string,
  token: TokenPlataforma,
  dependencies: Dependencies = {},
) {
  const tenantId = dependencies.allowedTenantId ?? TARGET_TENANT;
  await autorizarPlataforma(db, actorUid, token, FACULTAD);
  return resolverExigibilidadLegalTenant(db, tenantId, { projectId: dependencies.projectId });
}

function invalid(code: string): never { throw new HttpsError("invalid-argument", code); }
function failed(code: string): never { throw new HttpsError("failed-precondition", code); }
function isRecord(value: unknown): value is Record<string, any> { return !!value && typeof value === "object" && !Array.isArray(value); }
function fingerprint(value: unknown): string { return createHash("sha256").update(JSON.stringify(value)).digest("hex"); }

function parseInput(value: unknown, allowedTenantId: string) {
  if (!isRecord(value)) invalid("LEGAL_RELEASE_COMMAND_INVALID");
  const keys = ["commandId", "idempotencyKey", "correlationId", "causationId", "motivoCodigo", "empresaId", "destino", "expectedRevision"];
  if (Object.keys(value).some(key => !keys.includes(key))) invalid("LEGAL_RELEASE_COMMAND_INVALID");
  validarEnvelope(value as any);
  if (value.empresaId !== allowedTenantId) throw new HttpsError("permission-denied", "LEGAL_RELEASE_TENANT_OUT_OF_SCOPE");
  if (value.destino !== "PREPARACION" && value.destino !== "PAUSADA" && value.destino !== "EXIGIBLE") invalid("LEGAL_RELEASE_STATE_INVALID");
  if (!Number.isSafeInteger(value.expectedRevision) || (value.expectedRevision as number) < 0) invalid("LEGAL_RELEASE_REVISION_INVALID");
  return {
    empresaId: allowedTenantId,
    destino: value.destino as EstadoDestino,
    expectedRevision: value.expectedRevision as number,
  };
}

export function fechasComercialesVigentes(input: {
  estado?: unknown;
  trialFin?: unknown;
  periodoFin?: unknown;
  contratoFin: string;
  now: Date;
}): boolean {
  const today = input.now.toISOString().slice(0, 10);
  const estado = input.estado;
  if (estado === "trialing") return esFechaComercial(input.trialFin) && input.trialFin > today;
  if (estado === "active") {
    const fin = typeof input.periodoFin === "string" ? input.periodoFin : input.contratoFin;
    return esFechaComercial(fin) && fin > today;
  }
  return false;
}

export async function transicionarExigibilidadLegal(
  db: Firestore,
  actorUid: string,
  token: TokenPlataforma,
  raw: EntradaTransicionExigibilidadLegal,
  dependencies: Dependencies = {},
): Promise<ResultadoTransicionExigibilidadLegal> {
  const allowedTenantId = dependencies.allowedTenantId ?? TARGET_TENANT;
  const input = parseInput(raw, allowedTenantId);
  const env = raw as unknown as {
    commandId: string; idempotencyKey: string; correlationId: string; causationId: string | null; motivoCodigo: string;
  };
  const durableInput = { ...input, commandId: env.commandId, idempotencyKey: env.idempotencyKey, correlationId: env.correlationId, causationId: env.causationId, motivoCodigo: env.motivoCodigo };
  const commandFingerprint = fingerprint({ tipo: "TransicionarExigibilidadLegalTenant", ...durableInput });
  const refs = {
    idempotency: db.collection(COMANDOS).doc(`legal_release_idem_${env.idempotencyKey}`),
    command: db.collection(COMANDOS).doc(`legal_release_cmd_${env.commandId}`),
  };
  const result = await db.runTransaction(async tx => {
    await autorizarPlataforma(db, actorUid, token, FACULTAD, tx);
    const controlRef = db.collection(LEGAL_RELEASE_CONTROL_COLLECTION).doc(input.empresaId);
    const [controlSnap, idempotencySnap, commandSnap, companySnap] = await Promise.all([
      tx.get(controlRef), tx.get(refs.idempotency), tx.get(refs.command),
      tx.get(db.collection("empresas").doc(input.empresaId)),
    ]);
    const prior = idempotencySnap.exists ? idempotencySnap.data() : commandSnap.exists ? commandSnap.data() : null;
    if (prior) {
      if (prior.commandId !== env.commandId || prior.idempotencyKey !== env.idempotencyKey || prior.fingerprint !== commandFingerprint) {
        throw new HttpsError("already-exists", "LEGAL_RELEASE_IDEMPOTENCY_CONFLICT");
      }
      return { ...(prior.resultado as ResultadoTransicionExigibilidadLegal), idempotente: true };
    }
    if (!companySnap.exists || companySnap.data()?.empresaId && companySnap.data()?.empresaId !== input.empresaId) {
      throw new HttpsError("not-found", "LEGAL_RELEASE_TENANT_NOT_FOUND");
    }
    const current = controlSnap.exists ? controlSnap.data() : null;
    const currentRevision = current ? current.revision : 0;
    if (current && (current.schemaVersion !== 1 || current.empresaId !== input.empresaId
      || !Number.isSafeInteger(currentRevision) || currentRevision < 1
      || !["PREPARACION", "PAUSADA", "EXIGIBLE"].includes(current.estado))) {
      failed("LEGAL_RELEASE_CONTROL_INVALID");
    }
    if (currentRevision !== input.expectedRevision) failed("LEGAL_RELEASE_REVISION_CONFLICT");
    if (current?.estado === input.destino) failed("LEGAL_RELEASE_TRANSITION_REDUNDANT");
    if (input.destino === "EXIGIBLE" && current?.estado !== "PREPARACION" && current?.estado !== "PAUSADA") {
      failed("LEGAL_RELEASE_MUST_BE_PREPARED");
    }
    if (input.destino === "PAUSADA" && current?.estado !== "EXIGIBLE") failed("LEGAL_RELEASE_NOT_ACTIVE");
    if (input.destino === "PREPARACION" && current?.estado !== "PAUSADA" && current !== null) {
      failed("LEGAL_RELEASE_MUST_BE_PAUSED_FIRST");
    }

    let bundleId: string | null = typeof current?.bundleId === "string" ? current.bundleId : null;
    let release: Record<string, unknown> | null = null;
    if (input.destino === "EXIGIBLE") {
      const bundle = dependencies.bundle ?? BUNDLE_LEGAL_ACTUAL;
      if (!aceptaBundle(bundle)) failed("LEGAL_BUNDLE_NOT_PUBLISHED");
      const company = companySnap.data();
      if (company?.estado !== "activa" && company?.estado !== "trial") failed("LEGAL_TENANT_NOT_ACTIVE");
      const contract = await leerContratoVigenteEnTransaccion(db, tx, input.empresaId);
      if (!contract) failed("LEGAL_CURRENT_CONTRACT_NOT_VERIFIABLE");
      if (contract.estado === "active" && !contract.vigenciaComercial) failed("LEGAL_COMMERCIAL_TERM_NOT_CURRENT");
      const relationsRef = db.collection("suscripciones").doc(input.empresaId).collection("relaciones");
      const [subscriptionSnap, relationControlSnap] = await Promise.all([
        tx.get(db.collection("suscripciones").doc(input.empresaId)),
        tx.get(relationsRef.doc("_vigente")),
      ]);
      let commercialState = subscriptionSnap.data()?.estado;
      let trialFin = subscriptionSnap.data()?.trialFin;
      let periodoFin = subscriptionSnap.data()?.periodoFin;
      let relationId: string | null = null;
      if (relationControlSnap.exists) {
        const currentRelationId = relationControlSnap.data()?.relacionVigenteId;
        if (typeof currentRelationId !== "string") failed("LEGAL_CURRENT_CONTRACT_NOT_VERIFIABLE");
        const relationSnap = await tx.get(relationsRef.doc(currentRelationId));
        if (!relationSnap.exists) failed("LEGAL_CURRENT_CONTRACT_NOT_VERIFIABLE");
        commercialState = relationSnap.data()?.estado;
        trialFin = relationSnap.data()?.trialFin ?? trialFin;
        periodoFin = relationSnap.data()?.periodoFin ?? periodoFin;
        relationId = relationSnap.data()?.relacionId ?? null;
      }
      const commercialEnd = commercialState === "trialing" ? trialFin
        : commercialState === "active" ? periodoFin : null;
      if (!fechasComercialesVigentes({
        estado: commercialState,
        trialFin,
        periodoFin,
        contratoFin: contract.snapshot.vigencia.fin,
        now: (dependencies.now ?? (() => new Date()))(),
      })) failed("LEGAL_COMMERCIAL_TERM_NOT_CURRENT");
      const annex = await leerSnapshotAnexoTenant({
        db, tx, empresaId: input.empresaId, capacidadesContrato: contract.snapshot.capacidades, projectId: dependencies.projectId, bundle,
      });
      if (!annex.disponible) failed("LEGAL_TENANT_ANNEX_NOT_READY");
      const condiciones = proyectarCondiciones(contract);
      const documentos = documentosContratados(bundle);
      if (typeof commercialEnd !== "string") failed("LEGAL_COMMERCIAL_TERM_NOT_CURRENT");
      bundleId = bundle.id;
      release = {
        bundleId,
        ...(annex.modo === "ESTANDAR" ? { fuentesAnexoTenant: annex.fuentes } : {}),
        referenciaContrato: contract.referencia,
        sha256CondicionesComerciales: hashCondicionesComerciales(condiciones),
        sha256AnexoTenant: annex.sha256,
        revisionAnexoTenant: annex.modo === "FICHA_VERIFICADA" ? annex.fuentes.revisionAnexoTenant : null,
        revisionAutoridadContacto: annex.modo === "FICHA_VERIFICADA" ? annex.fuentes.revisionAutoridadContacto : null,
        revisionDesignacionContacto: annex.modo === "FICHA_VERIFICADA" ? annex.fuentes.revisionDesignacionContacto : null,
        documentos,
        revisionContrato: contract.revision,
        relacionVigenteId: contract.relacionVigenteId,
        estadoContrato: commercialState,
        snapshotContrato: contract.snapshot,
        vigenciaComercialFin: new Date(`${commercialEnd}T00:00:00.000Z`),
      };
    }

    const revision = currentRevision + 1;
    if (!Number.isSafeInteger(revision)) failed("LEGAL_RELEASE_REVISION_EXHAUSTED");
    const nextState: EstadoDestino = input.destino;
    const sameRelease = release && current?.bundleId === release.bundleId
      && current?.referenciaContrato === release.referenciaContrato
      && current?.sha256CondicionesComerciales === release.sha256CondicionesComerciales
      && current?.sha256AnexoTenant === release.sha256AnexoTenant
      && (release.fuentesAnexoTenant
        ? JSON.stringify(current?.fuentesAnexoTenant) === JSON.stringify(release.fuentesAnexoTenant)
        : current?.revisionAnexoTenant === release.revisionAnexoTenant
          && current?.revisionAutoridadContacto === release.revisionAutoridadContacto
          && current?.revisionDesignacionContacto === release.revisionDesignacionContacto)
      && JSON.stringify(current?.documentos) === JSON.stringify(release.documentos);
    const nextControl: Record<string, any> = {
      schemaVersion: 1,
      empresaId: input.empresaId,
      estado: nextState,
      revision,
      ...(release ?? (current ? {
        bundleId: current.bundleId ?? null,
        referenciaContrato: current.referenciaContrato ?? null,
        sha256CondicionesComerciales: current.sha256CondicionesComerciales ?? null,
        sha256AnexoTenant: current.sha256AnexoTenant ?? null,
        ...(current.fuentesAnexoTenant ? { fuentesAnexoTenant: current.fuentesAnexoTenant } : {}),
        revisionAnexoTenant: current.revisionAnexoTenant ?? null,
        revisionAutoridadContacto: current.revisionAutoridadContacto ?? null,
        revisionDesignacionContacto: current.revisionDesignacionContacto ?? null,
        documentos: current.documentos ?? null,
        revisionContrato: current.revisionContrato ?? null,
        relacionVigenteId: current.relacionVigenteId ?? null,
        estadoContrato: current.estadoContrato ?? null,
        snapshotContrato: current.snapshotContrato ?? null,
        vigenciaComercialFin: current.vigenciaComercialFin ?? null,
      } : {})),
      aceptacion: sameRelease ? current?.aceptacion ?? null : null,
      motivoCodigo: env.motivoCodigo,
      correlationId: env.correlationId,
      actualizadoPorUid: actorUid,
      actualizadoEn: FieldValue.serverTimestamp(),
      ...(current ? {} : { creadoEn: FieldValue.serverTimestamp() }),
    };
    if (controlSnap.exists) tx.update(controlRef, nextControl); else tx.create(controlRef, nextControl);
    const commandResult: ResultadoTransicionExigibilidadLegal = {
      empresaId: input.empresaId,
      estado: nextState,
      revision,
      bundleId: typeof nextControl.bundleId === "string" ? nextControl.bundleId : null,
      obligacionId: randomUUID(),
      idempotente: false,
    };
    const durable = {
      commandId: env.commandId,
      idempotencyKey: env.idempotencyKey,
      fingerprint: commandFingerprint,
      resultado: commandResult,
      empresaId: input.empresaId,
      obligacionId: commandResult.obligacionId,
      creadaEn: FieldValue.serverTimestamp(),
    };
    tx.create(refs.idempotency, durable);
    tx.create(refs.command, durable);
    const evidenceId = randomUUID();
    const eventType = nextState === "EXIGIBLE"
      ? "LEGAL_EXIGIBILIDAD_ACTIVADA"
      : nextState === "PAUSADA" ? "LEGAL_EXIGIBILIDAD_PAUSADA" : "LEGAL_EXIGIBILIDAD_PREPARADA";
    crearObligacionAuditoria(db, tx, {
      tipo: eventType,
      resultado: "CONFIRMADO",
      actor: { tipo: "OPERADOR", uid: actorUid },
      facultad: FACULTAD,
      comando: { id: env.commandId, tipo: "TransicionarExigibilidadLegalTenant" },
      agregado: { tipo: "CONTROL_EXIGIBILIDAD_LEGAL", id: input.empresaId },
      empresaObjetivoId: input.empresaId,
      revision: { esperada: input.expectedRevision as number, resultante: revision },
      correlacionId: env.correlationId,
      causacionId: env.causationId,
      motivo: { codigo: env.motivoCodigo, resumen: null },
      detalle: { estado: nextState, bundleId: commandResult.bundleId, fingerprint: commandFingerprint },
    }, { obligacionId: commandResult.obligacionId, evidenciaId: evidenceId });
    return commandResult;
  });
  if (!result.idempotente) {
    try { await emitirObligacionAuditoria(db, result.obligacionId); } catch { /* La obligación durable se reconcilia en segundo plano. */ }
  }
  return result;
}
