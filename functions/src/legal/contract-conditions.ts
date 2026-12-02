import { createHash } from "node:crypto";
import { esSnapshotContratoCompatible, rangoComercialValido, type SnapshotContrato } from "../../../lib/suscripciones/contrato";

export type CondicionesComercialesTenant = {
  referenciaContrato: string;
  codigoPlan: string;
  planVersion: number;
  periodicidad: "ANUAL";
  precio: { importe: number; moneda: string };
  vigencia: { inicio: string; fin: string };
  capacidades: string[];
  limites: Record<string, { unidad: string; valor: number }>;
  fiscalidad: { pais?: string; modalidad?: string; habilitada?: boolean } | null;
  trialDias: number | null;
};

export type ContratoVigente = {
  snapshot: SnapshotContrato;
  referencia: string;
  revision: number;
  relacionVigenteId: string | null;
  estado: string;
  trialFin: string;
  periodoFin: string;
  vigenciaComercial?: CondicionesComercialesTenant["vigencia"];
};

export function proyectarVigenciaComercial(lifecycle?: {
  estado?: unknown;
  periodoInicio?: unknown;
  periodoFin?: unknown;
}): CondicionesComercialesTenant["vigencia"] | undefined {
  if (lifecycle?.estado !== "active") return undefined;
  const { periodoInicio, periodoFin } = lifecycle;
  if (typeof periodoFin !== "string" || !rangoComercialValido(periodoInicio, periodoFin)) return undefined;
  return { inicio: periodoInicio, fin: periodoFin };
}

export function validarContrato(
  snapshot: unknown,
  revision: unknown,
  relacionId?: unknown,
  lifecycle?: { estado?: unknown; trialFin?: unknown; periodoInicio?: unknown; periodoFin?: unknown },
): ContratoVigente | null {
  if (!esSnapshotContratoCompatible(snapshot) || !Number.isSafeInteger(revision) || (revision as number) < 1) return null;
  const contrato = snapshot as SnapshotContrato;
  const fechaFinPredeterminada = contrato.vigencia.fin;
  const estado = typeof lifecycle?.estado === "string" && lifecycle.estado ? lifecycle.estado : "unknown";
  const trialFin = lifecycle?.trialFin ?? fechaFinPredeterminada;
  const periodoFin = lifecycle?.periodoFin ?? fechaFinPredeterminada;
  if (typeof trialFin !== "string" || typeof periodoFin !== "string") return null;
  const referencia = typeof relacionId === "string" && /^[A-Za-z0-9_-]{1,100}$/.test(relacionId)
    ? `relacion:${relacionId}`
    : `suscripcion:r${revision}`;
  return {
    snapshot: contrato,
    referencia,
    revision: revision as number,
    relacionVigenteId: referencia.startsWith("relacion:") ? relacionId as string : null,
    estado,
    trialFin,
    periodoFin,
    vigenciaComercial: proyectarVigenciaComercial(lifecycle),
  };
}

export function proyectarCondiciones(contrato: Pick<ContratoVigente, "snapshot" | "referencia" | "vigenciaComercial">): CondicionesComercialesTenant {
  const snapshot = contrato.snapshot;
  const limites = Object.fromEntries(Object.entries(snapshot.limites)
    .filter(([, value]) => !!value && typeof value.unidad === "string"
      && Number.isSafeInteger(value.valor) && value.valor >= 0)
    .sort(([left], [right]) => left.localeCompare(right)));
  const rawFiscalidad = snapshot.fiscalidad;
  const fiscalidad = rawFiscalidad ? {
    ...(typeof rawFiscalidad.pais === "string" ? { pais: rawFiscalidad.pais } : {}),
    ...(typeof rawFiscalidad.modalidad === "string" ? { modalidad: rawFiscalidad.modalidad } : {}),
    ...(typeof rawFiscalidad.habilitada === "boolean" ? { habilitada: rawFiscalidad.habilitada } : {}),
  } : null;
  return {
    referenciaContrato: contrato.referencia,
    codigoPlan: snapshot.codigoPlan,
    planVersion: snapshot.planVersion,
    periodicidad: snapshot.periodicidad,
    precio: { importe: snapshot.precio.importe, moneda: snapshot.precio.moneda },
    vigencia: contrato.vigenciaComercial ?? { inicio: snapshot.vigencia.inicio, fin: snapshot.vigencia.fin },
    capacidades: [...snapshot.capacidades].sort(),
    limites,
    fiscalidad,
    trialDias: "trialDias" in snapshot ? snapshot.trialDias : null,
  };
}

function ordenarJson(value: unknown): unknown {
  if (value === null || typeof value === "string" || typeof value === "boolean" || typeof value === "number") return value;
  if (Array.isArray(value)) return value.map(ordenarJson);
  if (typeof value === "object") {
    const entries = Object.entries(value as Record<string, unknown>)
      .filter(([, entry]) => entry !== undefined)
      .sort(([left], [right]) => left < right ? -1 : left > right ? 1 : 0)
      .map(([key, entry]) => [key, ordenarJson(entry)] as const);
    return Object.fromEntries(entries);
  }
  throw new Error("LEGAL_CONTRACT_CANONICAL_VALUE_INVALID");
}

export function hashCondicionesComerciales(condiciones: CondicionesComercialesTenant): string {
  return createHash("sha256").update(JSON.stringify(ordenarJson(condiciones)) ?? "null", "utf8").digest("hex");
}

export function snapshotCondicionesCoincide(value: unknown, expectedHash: string): boolean {
  if (!value || typeof value !== "object" || Array.isArray(value)) return false;
  try { return hashCondicionesComerciales(value as CondicionesComercialesTenant) === expectedHash; }
  catch { return false; }
}
