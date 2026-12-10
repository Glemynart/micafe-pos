import { createHash } from "node:crypto";
import { esFechaComercial, esSnapshotContratoCompatible } from "../../../lib/suscripciones/contrato";
import { BUNDLE_LEGAL_ACTUAL, type BundleLegal } from "./catalog";
import { hashCondicionesComerciales, proyectarCondiciones, proyectarVigenciaComercial, type ContratoVigente } from "./contract-conditions";
import { leerSnapshotAnexoTenantActual } from "./current-annex";
import { validarSnapshotAnexoPersistido, type TenantAnnexResult } from "./tenant-annex";
import { LEGAL_RELEASE_CONTROL_COLLECTION } from "./release-invalidation";

export { LEGAL_RELEASE_CONTROL_COLLECTION } from "./release-invalidation";
export type EstadoExigibilidadLegal = "NO_APLICA" | "PREPARACION" | "PAUSADA" | "EXIGIBLE" | "BLOQUEADA";

export class LegalEnforcementError extends Error {
  readonly code = "failed-precondition" as const;

  constructor(message: string) {
    super(message);
    this.name = "LegalEnforcementError";
  }
}

type DocumentoControl = { id: string; version: string; sha256: string };
type ControlLegal = {
  schemaVersion: 1;
  empresaId: string;
  estado: "PREPARACION" | "PAUSADA" | "EXIGIBLE";
  revision: number;
  bundleId?: string;
  referenciaContrato?: string;
  sha256CondicionesComerciales?: string;
  sha256AnexoTenant?: string;
  fuentesAnexoTenant?: Extract<TenantAnnexResult, { disponible: true }>['fuentes'];
  revisionAnexoTenant?: number;
  revisionAutoridadContacto?: number;
  revisionDesignacionContacto?: number;
  documentos?: DocumentoControl[];
  revisionContrato?: number;
  relacionVigenteId?: string | null;
  estadoContrato?: string;
  snapshotContrato?: unknown;
  vigenciaComercialFin?: unknown;
  aceptacion?: {
    aceptacionId: string;
    uid: string;
    bundleId: string;
    referenciaContrato: string;
    sha256CondicionesComerciales: string;
    sha256AnexoTenant: string;
    modoAnexo?: "ESTANDAR";
    documentos: DocumentoControl[];
    revisionExigibilidad: number;
  } | null;
};

export type EstadoExigibilidadResuelto = {
  empresaId: string;
  estado: EstadoExigibilidadLegal;
  revision: number | null;
  bundleId: string | null;
  anexoModo?: "FICHA_VERIFICADA" | "ESTANDAR";
  aceptacionRequerida: boolean;
  aceptacionValida: boolean;
};

function esRecord(value: unknown): value is Record<string, any> {
  return !!value && typeof value === "object" && !Array.isArray(value);
}

function sha256(value: unknown): value is string {
  return typeof value === "string" && /^[a-f0-9]{64}$/.test(value);
}

function listaDocumentosPublicados(bundle: BundleLegal): DocumentoControl[] | null {
  if (bundle.estado !== "EXIGIBLE") return null;
  const result = bundle.documentosContractualesRequeridos.map((id) => {
    const doc = bundle.documentos.find((candidate) => candidate.id === id && candidate.estado === "PUBLICADO");
    return doc ? { id: doc.id, version: doc.version, sha256: doc.sha256 } : null;
  });
  if (result.some((item) => item === null) || result.length === 0) return null;
  return result as DocumentoControl[];
}

function currentContractReference(revision: unknown, relationId?: unknown): string | null {
  if (!Number.isSafeInteger(revision) || (revision as number) < 1) return null;
  if (typeof relationId === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(relationId)) return `relacion:${relationId}`;
  return `suscripcion:r${revision}`;
}

async function leerContratoActual(db: any, empresaId: string, tx?: any) {
  const subscriptionRef = db.collection("suscripciones").doc(empresaId);
  const relationsRef = subscriptionRef.collection("relaciones");
  const get = (ref: any) => tx ? tx.get(ref) : ref.get();
  const [subscriptionSnap, controlSnap] = await Promise.all([get(subscriptionRef), get(relationsRef.doc("_vigente"))]);
  const subscription = subscriptionSnap.data();
  if (controlSnap.exists) {
    const relationId = controlSnap.data()?.relacionVigenteId;
    if (typeof relationId !== "string" || !/^[A-Za-z0-9_-]{1,100}$/.test(relationId)) {
      throw new LegalEnforcementError("LEGAL_CONTRACT_REFERENCE_INVALID");
    }
    const relationSnap = await get(relationsRef.doc(relationId));
    const relation = relationSnap.data();
    if (!relationSnap.exists || relation?.relacionId !== relationId || relation?.empresaId !== empresaId
      || relation?.schemaVersion !== 1 || !esSnapshotContratoCompatible(relation.snapshotContrato)) {
      throw new LegalEnforcementError("LEGAL_CONTRACT_REFERENCE_INVALID");
    }
    return {
      referencia: currentContractReference(relation.revision, relation.relacionId),
      snapshot: relation.snapshotContrato,
      revision: relation.revision,
      relacionVigenteId: relation.relacionId,
      estado: relation.estado,
      hashCondiciones: hashCondicionesComerciales(proyectarCondiciones({
        referencia: currentContractReference(relation.revision, relation.relacionId)!,
        snapshot: relation.snapshotContrato,
        vigenciaComercial: proyectarVigenciaComercial({
          estado: relation.estado,
          periodoInicio: relation.periodoInicio ?? subscription?.periodoInicio,
          periodoFin: relation.periodoFin ?? subscription?.periodoFin,
        }),
      })),
      trialFin: relation.trialFin ?? subscription?.trialFin ?? relation.snapshotContrato.vigencia.fin,
      periodoFin: relation.periodoFin ?? subscription?.periodoFin ?? relation.snapshotContrato.vigencia.fin,
    };
  }
  if (!subscriptionSnap.exists || subscription?.empresaId !== empresaId
    || !esSnapshotContratoCompatible(subscription?.snapshotContrato)) return null;
  return {
    referencia: currentContractReference(subscription.revision),
    snapshot: subscription.snapshotContrato,
    revision: subscription.revision,
    relacionVigenteId: null,
    estado: subscription.estado,
    hashCondiciones: hashCondicionesComerciales(proyectarCondiciones({
      referencia: currentContractReference(subscription.revision)!,
      snapshot: subscription.snapshotContrato,
      vigenciaComercial: proyectarVigenciaComercial(subscription),
    })),
    trialFin: subscription.trialFin ?? subscription.snapshotContrato.vigencia.fin,
    periodoFin: subscription.periodoFin ?? subscription.snapshotContrato.vigencia.fin,
  };
}

function idAceptacion(empresaId: string, referenciaContrato: string, uid: string, bundleId: string, sha256AnexoTenant: string): string {
  return createHash("sha256").update([empresaId, referenciaContrato, uid, bundleId, sha256AnexoTenant].join("\n"), "utf8").digest("hex");
}

function fechaReciboValida(value: unknown): boolean {
  try {
    const date = (value as { toDate?: () => unknown } | null)?.toDate?.();
    return date instanceof Date && Number.isFinite(date.getTime());
  } catch { return false; }
}

function fechaFinComercial(contract: { estado: unknown; trialFin: unknown; periodoFin: unknown }): string | null {
  const value = contract.estado === "trialing" ? contract.trialFin
    : contract.estado === "active" ? contract.periodoFin : null;
  return esFechaComercial(value) ? value : null;
}

function coincideTimestampFin(value: unknown, fecha: string | null): boolean {
  if (!fecha || !value) return false;
  try {
    const date = value instanceof Date
      ? value
      : typeof value === "object" && typeof (value as { toDate?: unknown }).toDate === "function"
        ? (value as { toDate: () => Date }).toDate()
        : null;
    return date instanceof Date && date.toISOString() === `${fecha}T00:00:00.000Z`;
  } catch { return false; }
}

function currentReleaseMatches(
  control: ControlLegal,
  bundle: BundleLegal,
  documents: DocumentoControl[],
  contract: Awaited<ReturnType<typeof leerContratoActual>>,
  annexHash: string,
  annexSources: Extract<TenantAnnexResult, { disponible: true }>["fuentes"],
): boolean {
  if (!contract) return false;
  const commercialEnd = fechaFinComercial(contract);
  const annexSourceMatches = annexSources.modo === "ESTANDAR"
    ? JSON.stringify(control.fuentesAnexoTenant) === JSON.stringify(annexSources)
      && control.revisionAnexoTenant == null
      && control.revisionAutoridadContacto == null
      && control.revisionDesignacionContacto == null
    : control.revisionAnexoTenant === annexSources.revisionAnexoTenant
      && control.revisionAutoridadContacto === annexSources.revisionAutoridadContacto
      && control.revisionDesignacionContacto === annexSources.revisionDesignacionContacto;
  return control.bundleId === bundle.id
    && control.referenciaContrato === contract.referencia
    && control.sha256CondicionesComerciales === contract.hashCondiciones
    && control.sha256AnexoTenant === annexHash
    && annexSourceMatches
    && JSON.stringify(control.documentos) === JSON.stringify(documents)
    && control.revisionContrato === contract.revision
    && control.relacionVigenteId === contract.relacionVigenteId
    && control.estadoContrato === contract.estado
    && JSON.stringify(control.snapshotContrato) === JSON.stringify(contract.snapshot)
    && coincideTimestampFin(control.vigenciaComercialFin, commercialEnd);
}

export async function resolverExigibilidadLegalTenant(
  db: any,
  empresaId: string,
  options: {
    tx?: any;
    bundle?: BundleLegal;
    projectId?: string;
    loadTenantAnnex?: (input: { db: any; tx?: any; empresaId: string; capacidadesContrato: string[]; projectId?: string; bundle?: BundleLegal }) => Promise<TenantAnnexResult>;
  } = {},
): Promise<EstadoExigibilidadResuelto> {
  const bundle = options.bundle ?? BUNDLE_LEGAL_ACTUAL;
  const controlRef = db.collection(LEGAL_RELEASE_CONTROL_COLLECTION).doc(empresaId);
  const controlSnap = options.tx ? await options.tx.get(controlRef) : await controlRef.get();
  if (!controlSnap.exists) return {
    empresaId, estado: "NO_APLICA", revision: null, bundleId: null, anexoModo: bundle.anexoModo ?? "FICHA_VERIFICADA", aceptacionRequerida: false, aceptacionValida: false,
  };
  const control = controlSnap.data() as ControlLegal;
  if (control?.schemaVersion !== 1 || control.empresaId !== empresaId
    || !Number.isSafeInteger(control.revision) || control.revision < 1
    || !["PREPARACION", "PAUSADA", "EXIGIBLE"].includes(control.estado)) {
    throw new LegalEnforcementError("LEGAL_RELEASE_CONTROL_INVALID");
  }
  if (control.estado !== "EXIGIBLE") return {
    empresaId, estado: control.estado, revision: control.revision,
    bundleId: typeof control.bundleId === "string" ? control.bundleId : null,
    anexoModo: bundle.anexoModo ?? "FICHA_VERIFICADA",
    aceptacionRequerida: false, aceptacionValida: false,
  };

  const publishedDocuments = listaDocumentosPublicados(bundle);
  if (!publishedDocuments || !control.referenciaContrato || !sha256(control.sha256CondicionesComerciales)
    || !sha256(control.sha256AnexoTenant) || !Array.isArray(control.documentos)) {
    return { empresaId, estado: "BLOQUEADA", revision: control.revision, bundleId: control.bundleId ?? null, anexoModo: bundle.anexoModo ?? "FICHA_VERIFICADA", aceptacionRequerida: true, aceptacionValida: false };
  }
  const contract = await leerContratoActual(db, empresaId, options.tx);
  if (!contract?.referencia || !esSnapshotContratoCompatible(contract.snapshot)) {
    return { empresaId, estado: "BLOQUEADA", revision: control.revision, bundleId: control.bundleId ?? null, anexoModo: bundle.anexoModo ?? "FICHA_VERIFICADA", aceptacionRequerida: true, aceptacionValida: false };
  }
  const commercialEnd = fechaFinComercial(contract);
  if (!commercialEnd || !["trialing", "active"].includes(contract.estado)
    || commercialEnd <= new Date().toISOString().slice(0, 10)) {
    return { empresaId, estado: "BLOQUEADA", revision: control.revision, bundleId: control.bundleId ?? null, anexoModo: bundle.anexoModo ?? "FICHA_VERIFICADA", aceptacionRequerida: true, aceptacionValida: false };
  }
  const annex = await (options.loadTenantAnnex ?? leerSnapshotAnexoTenantActual)({
    db, tx: options.tx, empresaId, capacidadesContrato: contract.snapshot.capacidades, projectId: options.projectId, bundle,
  });
  if (!annex.disponible || !currentReleaseMatches(
    control, bundle, publishedDocuments, contract, annex.sha256, annex.fuentes,
  )) {
    return { empresaId, estado: "BLOQUEADA", revision: control.revision, bundleId: control.bundleId ?? null, anexoModo: bundle.anexoModo ?? "FICHA_VERIFICADA", aceptacionRequerida: true, aceptacionValida: false };
  }

  const projection = control.aceptacion;
  if (!esRecord(projection)) return {
    empresaId, estado: "EXIGIBLE", revision: control.revision, bundleId: control.bundleId!, anexoModo: bundle.anexoModo ?? "FICHA_VERIFICADA", aceptacionRequerida: true, aceptacionValida: false,
  };
  const validProjection = projection.revisionExigibilidad === control.revision
    && projection.bundleId === control.bundleId
    && projection.referenciaContrato === control.referenciaContrato
    && projection.sha256CondicionesComerciales === control.sha256CondicionesComerciales
    && projection.sha256AnexoTenant === control.sha256AnexoTenant
    && JSON.stringify(projection.documentos) === JSON.stringify(control.documentos)
    && typeof projection.uid === "string" && projection.uid.length > 0
    && typeof projection.aceptacionId === "string"
    && projection.aceptacionId === idAceptacion(empresaId, projection.referenciaContrato, projection.uid, projection.bundleId, projection.sha256AnexoTenant);
  const annexModeMatches = bundle.anexoModo === "ESTANDAR"
    ? projection.modoAnexo === "ESTANDAR"
    : projection.modoAnexo === undefined;
  if (!validProjection || !annexModeMatches) return {
    empresaId, estado: "BLOQUEADA", revision: control.revision, bundleId: control.bundleId!, anexoModo: bundle.anexoModo ?? "FICHA_VERIFICADA", aceptacionRequerida: true, aceptacionValida: false,
  };
  const receiptRef = db.collection("empresas").doc(empresaId).collection("aceptacionesLegales").doc(projection.aceptacionId);
  const receiptSnap = options.tx ? await options.tx.get(receiptRef) : await receiptRef.get();
  const receipt = receiptSnap.data();
  const validReceipt = receiptSnap.exists
    && receipt?.schemaVersion === (bundle.anexoModo === "ESTANDAR" ? 3 : 2)
    && receipt?.empresaId === empresaId
    && receipt?.aceptacionId === projection.aceptacionId
    && receipt?.uid === projection.uid
    && receipt?.relacion === "ADMIN_TENANT_REPRESENTANTE_DECLARADO"
    && receipt?.facultadRepresentacionDeclarada === true
    && receipt?.bundleId === projection.bundleId
    && receipt?.referenciaContrato === projection.referenciaContrato
    && receipt?.sha256CondicionesComerciales === projection.sha256CondicionesComerciales
    && receipt?.sha256AnexoTenant === projection.sha256AnexoTenant
    && (bundle.anexoModo === "ESTANDAR" ? receipt?.modoAnexo === "ESTANDAR" : receipt?.modoAnexo === undefined)
    && validarSnapshotAnexoPersistido(receipt?.anexoTenant, empresaId, projection.sha256AnexoTenant, bundle.anexoModo ?? "FICHA_VERIFICADA")
    && JSON.stringify(receipt?.documentos) === JSON.stringify(projection.documentos)
    && fechaReciboValida(receipt?.aceptadoEn);
  return {
    empresaId,
    estado: "EXIGIBLE",
    revision: control.revision,
    bundleId: control.bundleId!,
    anexoModo: bundle.anexoModo ?? "FICHA_VERIFICADA",
    aceptacionRequerida: !validReceipt,
    aceptacionValida: !!validReceipt,
  };
}

export async function exigirAceptacionLegalVigente(
  db: any,
  empresaId: string,
  options: { tx?: any } = {},
): Promise<void> {
  const estado = await resolverExigibilidadLegalTenant(db, empresaId, options);
  if (estado.estado === "NO_APLICA" || estado.estado === "PREPARACION" || estado.estado === "PAUSADA") return;
  if (estado.estado !== "EXIGIBLE" || !estado.aceptacionValida) {
    throw new LegalEnforcementError("LEGAL_ACCEPTANCE_REQUIRED");
  }
}
