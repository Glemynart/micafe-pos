import { createHash } from "node:crypto";
import { FieldValue, type Firestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import { autorizarPlataforma, type TokenPlataforma } from "../platform/authorization";
import { leerControlPlazo, MODOS_PLAZO, type ModoPlazo } from "./claim-release-integrity";

const ID = /^[A-Za-z0-9_-]{1,120}$/;

export function puedeGobernarPlazosEnEntorno(projectId: string | undefined, emulatorHost: string | undefined): boolean {
  return projectId === "micafe-pos-staging"
    || (projectId?.startsWith("demo-") === true && /^127\.0\.0\.1:\d+$/.test(emulatorHost ?? ""));
}

function exigirEntornoControlStagingOSintetico(): void {
  const projectId = process.env.GCLOUD_PROJECT ?? process.env.GCP_PROJECT;
  if (!puedeGobernarPlazosEnEntorno(projectId, process.env.FIRESTORE_EMULATOR_HOST)) {
    throw new HttpsError("failed-precondition", "CONTROL_RELEASE_SOLO_STAGING");
  }
}

/** Lee el modo y verifica su actuación vigente sin exponer el documento privado. */
export async function consultarPlazoReclamos(
  db: Firestore,
  actor: { uid: string; token: TokenPlataforma },
) {
  exigirEntornoControlStagingOSintetico();
  return db.runTransaction(async tx => {
    await autorizarPlataforma(db, actor.uid, actor.token, "LEGAL_RELEASE_GOBERNAR", tx);
    const { modo, revision } = await leerControlPlazo(tx, db);
    return { modo, revision, controlConfigurado: revision > 0 };
  });
}

/** Cambia el release global con autorización revalidada y evidencia atómica. */
export async function transicionarPlazoReclamos(
  db: Firestore,
  actor: { uid: string; token: TokenPlataforma },
  raw: unknown,
) {
  exigirEntornoControlStagingOSintetico();
  if (!raw || typeof raw !== "object" || Array.isArray(raw)) throw new HttpsError("invalid-argument", "CONTROL_ENTRADA_INVALIDA");
  const input = raw as Record<string, unknown>;
  if (Object.keys(input).some(k => !["commandId", "expectedRevision", "destino", "evidenciaRef"].includes(k))
    || typeof input.commandId !== "string" || !ID.test(input.commandId)
    || !Number.isSafeInteger(input.expectedRevision) || (input.expectedRevision as number) < 0
    || !MODOS_PLAZO.includes(input.destino as ModoPlazo)
    || typeof input.evidenciaRef !== "string" || !ID.test(input.evidenciaRef)) {
    throw new HttpsError("invalid-argument", "CONTROL_ENTRADA_INVALIDA");
  }
  const commandId = input.commandId as string;
  const expectedRevision = input.expectedRevision as number;
  const destino = input.destino as ModoPlazo;
  const evidenciaRef = input.evidenciaRef as string;
  const fingerprint = createHash("sha256").update(JSON.stringify([actor.uid, commandId, expectedRevision, destino, evidenciaRef])).digest("hex");
  return db.runTransaction(async tx => {
    await autorizarPlataforma(db, actor.uid, actor.token, "LEGAL_RELEASE_GOBERNAR", tx);
    const { ref: control, modo: origen, revision } = await leerControlPlazo(tx, db);
    const event = control.collection("transiciones").doc(commandId);
    const eventSnapshot = await tx.get(event);
    if (eventSnapshot.exists) {
      if (eventSnapshot.data()?.fingerprint !== fingerprint) throw new HttpsError("already-exists", "CONTROL_COMANDO_DISTINTO");
      if (revision < expectedRevision + 1) throw new HttpsError("failed-precondition", "CONTROL_PLAZO_INVALIDO");
      return { modo: destino, revision: expectedRevision + 1, idempotente: true };
    }
    if (revision !== expectedRevision || !Number.isSafeInteger(expectedRevision + 1)) throw new HttpsError("failed-precondition", "CONTROL_REVISION_CONFLICTO");
    if (origen === destino || (origen !== "PAUSADO" && destino !== "PAUSADO")) {
      throw new HttpsError("failed-precondition", "CONTROL_TRANSICION_INVALIDA");
    }
    const nextRevision = expectedRevision + 1;
    tx.set(control, { schemaVersion: 1, modo: destino, revision: nextRevision, ultimoComandoId: commandId, actualizadoEn: FieldValue.serverTimestamp(), actualizadoPorUid: actor.uid });
    tx.create(event, { schemaVersion: 1, commandId, fingerprint, actorUid: actor.uid, facultad: "LEGAL_RELEASE_GOBERNAR",
      origen, destino, revisionAnterior: expectedRevision, revision: nextRevision, evidenciaRef, creadoEn: FieldValue.serverTimestamp() });
    return { modo: destino, revision: nextRevision, idempotente: false };
  });
}
