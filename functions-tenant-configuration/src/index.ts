import { getApps, initializeApp } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { onCall } from "firebase-functions/v2/https";
import { obtenerConfiguracionEmpresa as leerConfiguracionTenant } from "../../functions/src/tenant-configuration/shared";
import { obtenerCuentaRuntimeTenantConfiguration } from "./runtime-identity";

if (!getApps().length) initializeApp();

const serviceAccount = obtenerCuentaRuntimeTenantConfiguration(process.env.GCLOUD_PROJECT);
const options = {
  region: "us-central1",
  ...(serviceAccount ? { serviceAccount } : {}),
};

/** Adapter aislado de lectura tenant-aware; no declara Secrets. */
export const obtenerConfiguracionEmpresa = onCall(
  options,
  async (request) => leerConfiguracionTenant(request, getFirestore()),
);
