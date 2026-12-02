export const LEGAL_RELEASE_CONTROL_COLLECTION = "saas_legal_release_controls";

/** Invalidates an active legal projection in the same transaction as a source change. */
export function invalidarControlLegalPorCambioFuente(input: {
  tx: any;
  controlRef: any;
  controlSnap: any;
  timestamp: unknown;
  actorUid: string;
  fuente: "DESIGNACION_CONTACTO" | "AUTORIDAD_CONTACTO" | "ANEXO_TENANT";
  revisionFuente: number;
}): void {
  if (!input.controlSnap?.exists) return;
  const current = input.controlSnap.data();
  if (current?.estado !== "EXIGIBLE") return;
  if (!Number.isSafeInteger(current.revision) || current.revision < 1 || !Number.isSafeInteger(input.revisionFuente)) {
    throw new Error("LEGAL_RELEASE_CONTROL_INVALID");
  }
  input.tx.update(input.controlRef, {
    revision: current.revision + 1,
    aceptacion: null,
    invalidacionFuente: {
      fuente: input.fuente,
      revisionFuente: input.revisionFuente,
      actorUid: input.actorUid,
      invalidadaEn: input.timestamp,
    },
    actualizadoPorUid: input.actorUid,
    actualizadoEn: input.timestamp,
  });
}
