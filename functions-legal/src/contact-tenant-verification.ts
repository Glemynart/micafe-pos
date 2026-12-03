import { FieldValue, type Firestore } from "firebase-admin/firestore";
import { HttpsError } from "firebase-functions/v2/https";
import {
  createFirestoreContactAuthorityRepository,
  createTenantContactVerificationWorkflow,
} from "../../functions/src/legal/contact-authority";

const ID = /^[A-Za-z0-9_-]{1,120}$/;
const TOKEN = /^[A-Za-z0-9_-]{43}$/;
const COMPANY_STATES = new Set(["activa", "trial"]);

type Actor = { uid: string; empresaId: string; rol: string };

function failClosed(): never {
  throw new HttpsError("failed-precondition", "CONTACTO_EXPORTACION_VERIFICACION_NO_DISPONIBLE");
}

/**
 * Consumes a channel challenge only from an active tenant admin session.
 * This implementation intentionally has no external delivery provider and
 * only accepts synthetic Emulator projects.
 */
export function createTenantContactVerificationManager({
  db,
  projectId,
  allowSyntheticWrites = false,
  now = () => Date.now(),
}: {
  db: Firestore;
  projectId: string;
  allowSyntheticWrites?: boolean;
  now?: () => number;
}) {
  const repository = createFirestoreContactAuthorityRepository({
    db,
    serverTimestamp: () => FieldValue.serverTimestamp(),
  });

  async function handle(actor: Actor, rawInput: unknown) {
    if (!actor || !ID.test(actor.uid ?? "") || !ID.test(actor.empresaId ?? "") || actor.rol !== "admin") {
      throw new HttpsError("permission-denied", "CONTACTO_EXPORTACION_VERIFICACION_NO_AUTORIZADA");
    }
    if (!allowSyntheticWrites || !projectId.startsWith("demo-")) failClosed();
    if (!rawInput || typeof rawInput !== "object" || Array.isArray(rawInput)) {
      throw new HttpsError("invalid-argument", "CONTACTO_EXPORTACION_ENTRADA_INVALIDA");
    }
    const input = rawInput as Record<string, unknown>;
    if (Object.keys(input).some(key => !["challengeId", "codigo"].includes(key))
      || typeof input.challengeId !== "string" || !ID.test(input.challengeId)
      || typeof input.codigo !== "string" || !TOKEN.test(input.codigo)) {
      throw new HttpsError("invalid-argument", "CONTACTO_EXPORTACION_ENTRADA_INVALIDA");
    }

    const authorizeTenantAdmin = async ({ empresaId, uid }: { projectId: string; empresaId: string; uid: string }, tx?: FirebaseFirestore.Transaction) => {
      if (!tx || empresaId !== actor.empresaId || uid !== actor.uid || actor.rol !== "admin") return false;
      const companyRef = db.collection("empresas").doc(empresaId);
      const membershipRef = db.collection("membresias").doc(`${empresaId}_${uid}`);
      const [companySnap, membershipSnap] = await Promise.all([tx.get(companyRef), tx.get(membershipRef)]);
      const company = companySnap.data();
      const membership = membershipSnap.data();
      return companySnap.exists && COMPANY_STATES.has(String(company?.estado))
        && membershipSnap.exists
        && membership?.empresaId === empresaId
        && membership?.uid === uid
        && membership?.rol === "admin"
        && membership?.estado === "activa"
        && membership?.activo === true;
    };

    try {
      return await createTenantContactVerificationWorkflow({ repository, authorizeTenantAdmin, now }).verify({
        projectId,
        empresaId: actor.empresaId,
        tenantAdminUid: actor.uid,
        challengeId: input.challengeId,
        token: input.codigo,
      });
    } catch (error) {
      if (error instanceof HttpsError) throw error;
      if (error instanceof Error && error.message === "CONTACT_AUTHORITY_TENANT_ADMIN_UNAUTHORIZED") {
        throw new HttpsError("permission-denied", "CONTACTO_EXPORTACION_VERIFICACION_NO_AUTORIZADA");
      }
      throw new HttpsError("failed-precondition", "CONTACTO_EXPORTACION_VERIFICACION_NO_COMPLETADA");
    }
  }

  return Object.freeze({ handle });
}
