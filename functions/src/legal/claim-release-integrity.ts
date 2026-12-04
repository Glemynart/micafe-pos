import { createHash } from "node:crypto";
import { Timestamp, type Firestore, type Transaction } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";

export const MODOS_PLAZO = ["COMPLETO", "PAUSADO", "INICIAL"] as const;
export type ModoPlazo = typeof MODOS_PLAZO[number];
const ID = /^[A-Za-z0-9_-]{1,120}$/;

/** Fences data-plane changes with a deployment-controlled value. */
export function exigirModoDespliegue(modo: ModoPlazo, env: NodeJS.ProcessEnv = process.env): void {
  const permitted = env.DUSEMA_RECLAMOS_MODO_AUTORIZADO;
  const localDemo = /^demo-/.test(env.GCLOUD_PROJECT ?? "")
    && /^127\.0\.0\.1:\d+$/.test(env.FIRESTORE_EMULATOR_HOST ?? "");
  if (permitted === undefined && localDemo) return;
  if (permitted !== "COMPLETO" && permitted !== "INICIAL" && permitted !== "PAUSADO") {
    throw new HttpsError("failed-precondition", "CONTROL_DESPLIEGUE_INVALIDO");
  }
  if (modo === "PAUSADO" || permitted === "PAUSADO") {
    throw new HttpsError("unavailable", "RECLAMOS_TEMPORALMENTE_PAUSADOS");
  }
  if (modo !== permitted) throw new HttpsError("failed-precondition", "CONTROL_DESPLIEGUE_NO_COINCIDE");
}

/** El documento y su última actuación se leen en la misma transacción. */
export async function leerControlPlazo(tx: Transaction, db: Firestore) {
  const ref = db.collection("controles_release_privacidad").doc("plazo_reclamos");
  const snapshot = await tx.get(ref);
  if (!snapshot.exists) {
    // Una instalación nueva no tiene historial; si el control fue borrado,
    // las actuaciones huérfanas impiden volver silenciosamente al valor inicial.
    const history = await tx.get(ref.collection("transiciones").limit(1));
    if (!history.empty) throw new HttpsError("failed-precondition", "CONTROL_PLAZO_INVALIDO");
    return { ref, modo: "COMPLETO" as ModoPlazo, revision: 0 };
  }
  const control = snapshot.data()!;
  if (control.schemaVersion !== 1 || !Number.isSafeInteger(control.revision) || control.revision < 1
    || !MODOS_PLAZO.includes(control.modo) || typeof control.ultimoComandoId !== "string" || !ID.test(control.ultimoComandoId)
    || typeof control.actualizadoPorUid !== "string") throw new HttpsError("failed-precondition", "CONTROL_PLAZO_INVALIDO");
  const event = (await tx.get(ref.collection("transiciones").doc(control.ultimoComandoId))).data();
  const fingerprint = event && typeof event.evidenciaRef === "string" && ID.test(event.evidenciaRef)
    ? createHash("sha256").update(JSON.stringify([event.actorUid, event.commandId, event.revisionAnterior, event.destino, event.evidenciaRef])).digest("hex") : null;
  if (!event || event.schemaVersion !== 1 || event.commandId !== control.ultimoComandoId
    || event.actorUid !== control.actualizadoPorUid || event.facultad !== "LEGAL_RELEASE_GOBERNAR"
    || event.revision !== control.revision || event.revisionAnterior !== control.revision - 1
    || !MODOS_PLAZO.includes(event.origen) || event.origen === event.destino
    || (event.origen !== "PAUSADO" && event.destino !== "PAUSADO")
    || event.destino !== control.modo || event.fingerprint !== fingerprint || !(event.creadoEn instanceof Timestamp)) {
    throw new HttpsError("failed-precondition", "CONTROL_PLAZO_INVALIDO");
  }
  return { ref, modo: control.modo as ModoPlazo, revision: control.revision as number };
}
