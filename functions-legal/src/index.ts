import { getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { HttpsError, onCall, onRequest } from "firebase-functions/v2/https";
import { defineSecret } from "firebase-functions/params";
import { tramitarReclamoPrivacidad } from "../../functions/src/legal/privacy-claims";
import { tramitarConsultaPrivacidad } from "../../functions/src/legal/privacy-inquiries";
import { isPublicPrivacyIntakeEnabled } from "../../lib/legal/public-privacy-intake-feature";
import { obtenerCuentaRuntimeLegal } from "./runtime-identity";
import {
  aceptarDocumentosLegalesTenant as ejecutarAceptarDocumentosLegalesTenant,
  consultarEstadoLegalTenant as ejecutarConsultarEstadoLegalTenant,
} from "../../functions/src/legal/handler";
import { createContactExportManager } from "./contact-export-manager";
import { createTenantContactVerificationManager } from "./contact-tenant-verification";
import { createPublicPrivacyHttpHandler, resolvePublicPrivacySecurity } from "./public-privacy-http";
import { tramitarEntradaPublicaPrivacidad } from "../../functions/src/legal/public-privacy-intake";
import { consultarPlazoReclamos, transicionarPlazoReclamos } from "../../functions/src/legal/claim-release-control";
import { exigirTenantActivo } from "../../functions/src/tenant-configuration/authority";
import { resolverExigibilidadLegalTenant } from "../../functions/src/legal/enforcement-functions";
import { consultarExigibilidadLegalTenantSaas as ejecutarConsultarExigibilidadLegalTenantSaas, transicionarExigibilidadLegal } from "../../functions/src/legal/release-control";
import {
  consultarDeclaracionAnexoTenant as ejecutarConsultarDeclaracionAnexoTenant,
  declararAnexoTenant as ejecutarDeclararAnexoTenant,
  listarDeclaracionesAnexoPendientes as ejecutarListarDeclaracionesAnexoPendientes,
  revocarVerificacionAnexoTenant as ejecutarRevocarVerificacionAnexoTenant,
  verificarAnexoTenant as ejecutarVerificarAnexoTenant,
} from "../../functions/src/legal/tenant-annex-workflow";
import type { TokenPlataforma } from "../../functions/src/platform/authorization";

if (!getApps().length) initializeApp();

const serviceAccount = obtenerCuentaRuntimeLegal(process.env.GCLOUD_PROJECT);
const publicPrivacyHmacSecret = defineSecret("PUBLIC_PRIVACY_INTAKE_HMAC_SECRET");

async function autenticarOperadorLegal(request: {
  auth?: { uid: string };
  rawRequest: { get(name: string): string | undefined };
}) {
  const bearer = request.rawRequest.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
  if (!request.auth || !bearer) throw new HttpsError("unauthenticated", "Autenticación requerida.");
  const token = await getAuth().verifyIdToken(bearer, true).catch(() => {
    throw new HttpsError("unauthenticated", "Autenticación requerida.");
  });
  if (token.uid !== request.auth.uid) throw new HttpsError("unauthenticated", "Autenticación requerida.");
  return { uid: token.uid, token: { saas: token.saas } as TokenPlataforma };
}

export const consultarEstadoLegalTenant = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => ejecutarConsultarEstadoLegalTenant(request),
);

export const aceptarDocumentosLegalesTenant = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => ejecutarAceptarDocumentosLegalesTenant(request),
);

/** Estado mínimo de exigibilidad para mostrar la puerta de acceso a cualquier miembro. */
export const consultarExigibilidadLegalTenant = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    const tenant = await exigirTenantActivo(request, getFirestore(), { excepcionLegal: "DOCUMENTOS" });
    return resolverExigibilidadLegalTenant(getFirestore(), tenant.id);
  },
);

/** Release idempotente y auditado, con facultad de plataforma no concedida por defecto. */
export const transicionarExigibilidadLegalTenantSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    return transicionarExigibilidadLegal(
      getFirestore(), request.auth.uid, request.auth.token as TokenPlataforma, request.data,
    );
  },
);

/** Consulta de una sola empresa para el operador con facultad dedicada. */
export const consultarExigibilidadLegalTenantSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    if (!request.auth) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    return ejecutarConsultarExigibilidadLegalTenantSaas(
      getFirestore(), request.auth.uid, request.auth.token as TokenPlataforma,
    );
  },
);

export const consultarDeclaracionAnexoTenant = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => ejecutarConsultarDeclaracionAnexoTenant(request, { db: getFirestore() }),
);

export const declararAnexoTenantSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => ejecutarDeclararAnexoTenant(request, { db: getFirestore() }),
);

export const listarDeclaracionesAnexoTenantSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    const actor = await autenticarOperadorLegal(request);
    return ejecutarListarDeclaracionesAnexoPendientes(getFirestore(), actor.uid, actor.token);
  },
);

export const verificarAnexoTenantSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    const actor = await autenticarOperadorLegal(request);
    return ejecutarVerificarAnexoTenant(getFirestore(), actor.uid, actor.token, request.data);
  },
);

export const revocarVerificacionAnexoTenantSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    const actor = await autenticarOperadorLegal(request);
    return ejecutarRevocarVerificacionAnexoTenant(getFirestore(), actor.uid, actor.token, request.data);
  },
);

export const tramitarReclamoPrivacidadSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    const bearer = request.rawRequest.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!request.auth || !bearer) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    const token = await getAuth().verifyIdToken(bearer, true).catch(() => {
      throw new HttpsError("unauthenticated", "Autenticación requerida.");
    });
    if (token.uid !== request.auth.uid) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    return tramitarReclamoPrivacidad(getFirestore(), { uid: token.uid, token: { saas: token.saas } }, request.data);
  },
);

export const transicionarPlazoReclamosSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async request => {
    const actor = await autenticarOperadorLegal(request);
    return transicionarPlazoReclamos(getFirestore(), actor, request.data);
  },
);

export const consultarPlazoReclamosSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async request => {
    const actor = await autenticarOperadorLegal(request);
    return consultarPlazoReclamos(getFirestore(), actor);
  },
);

export const tramitarConsultaPrivacidadSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    const bearer = request.rawRequest.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!request.auth || !bearer) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    const token = await getAuth().verifyIdToken(bearer, true).catch(() => {
      throw new HttpsError("unauthenticated", "Autenticación requerida.");
    });
    if (token.uid !== request.auth.uid) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    return tramitarConsultaPrivacidad(getFirestore(), { uid: token.uid, token: { saas: token.saas } }, request.data);
  },
);

export const administrarContactoExportacionSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    const bearer = request.rawRequest.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!request.auth || !bearer) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    const token = await getAuth().verifyIdToken(bearer, true).catch(() => {
      throw new HttpsError("unauthenticated", "Autenticación requerida.");
    });
    if (token.uid !== request.auth.uid) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    const projectId = process.env.GCLOUD_PROJECT ?? process.env.GCP_PROJECT;
    if (!projectId) throw new HttpsError("failed-precondition", "CONTACTO_EXPORTACION_NO_DISPONIBLE");
    const syntheticEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST) && projectId.startsWith("demo-");
    const manager = createContactExportManager({
      db: getFirestore(), projectId, allowSyntheticWrites: syntheticEmulator,
    });
    return manager.handle({ uid: token.uid, token: { saas: token.saas } }, request.data);
  },
);

/** Consumes the one-time challenge from the verified admin session of the same tenant. */
export const verificarContactoExportacionTenant = onCall(
  { region: "us-central1", invoker: "public", serviceAccount },
  async (request) => {
    const bearer = request.rawRequest.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!request.auth || !bearer) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    const token = await getAuth().verifyIdToken(bearer, true).catch(() => {
      throw new HttpsError("unauthenticated", "Autenticación requerida.");
    });
    if (token.uid !== request.auth.uid) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    const db = getFirestore();
    const tenant = await exigirTenantActivo({ auth: { uid: token.uid, token: token as Record<string, unknown> } }, db, { excepcionLegal: "DOCUMENTOS" });
    if (tenant.rol !== "admin" || token.rol !== "admin") {
      throw new HttpsError("permission-denied", "CONTACTO_EXPORTACION_VERIFICACION_NO_AUTORIZADA");
    }
    const projectId = process.env.GCLOUD_PROJECT ?? process.env.GCP_PROJECT;
    if (!projectId) throw new HttpsError("failed-precondition", "CONTACTO_EXPORTACION_VERIFICACION_NO_DISPONIBLE");
    const syntheticEmulator = Boolean(process.env.FIRESTORE_EMULATOR_HOST) && projectId.startsWith("demo-");
    const manager = createTenantContactVerificationManager({ db, projectId, allowSyntheticWrites: syntheticEmulator });
    return manager.handle({ uid: token.uid, empresaId: tenant.id, rol: tenant.rol }, request.data);
  },
);

export const gestionarEntradaPublicaPrivacidad = onRequest(
  {
    region: "us-central1",
    invoker: "public",
    serviceAccount,
    secrets: [publicPrivacyHmacSecret],
    cors: [
      "https://pos.dusema.com",
      "https://micafe-pos--micafe-pos.us-central1.hosted.app",
      "https://micafe-pos--micafe-pos-staging.us-central1.hosted.app",
      "http://localhost:3000",
      "http://localhost:3002",
      "http://127.0.0.1:3000",
      "http://127.0.0.1:3002",
    ],
    maxInstances: 10,
  },
  createPublicPrivacyHttpHandler({
    db: () => getFirestore(),
    enabled: () => isPublicPrivacyIntakeEnabled(),
    security: (request) => resolvePublicPrivacySecurity(request, publicPrivacyHmacSecret.value()),
  }),
);

export const tramitarEntradaPublicaPrivacidadSaas = onCall(
  { region: "us-central1", invoker: "public", serviceAccount, secrets: [publicPrivacyHmacSecret] },
  async (request) => {
    const bearer = request.rawRequest.get("authorization")?.match(/^Bearer (\S+)$/i)?.[1];
    if (!request.auth || !bearer) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    const token = await getAuth().verifyIdToken(bearer, true).catch(() => {
      throw new HttpsError("unauthenticated", "Autenticación requerida.");
    });
    if (token.uid !== request.auth.uid) throw new HttpsError("unauthenticated", "Autenticación requerida.");
    return tramitarEntradaPublicaPrivacidad(
      getFirestore(), { uid: token.uid, token: { saas: token.saas } }, request.data, publicPrivacyHmacSecret.value(),
    );
  },
);
