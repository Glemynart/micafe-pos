import { getApps, initializeApp } from "firebase-admin/app";
import { onCall } from "firebase-functions/v2/https";
import { ejecutarRegistrarPerfilComercialBodegaV1 } from "../../functions/src/tenant-profile/handler";
import { obtenerCuentaRuntimeTenantProfile } from "./runtime-identity";

if (!getApps().length) initializeApp();

const serviceAccount = obtenerCuentaRuntimeTenantProfile(process.env.GCLOUD_PROJECT);
const options = {
  region: "us-central1",
  invoker: "public" as const,
  ...(serviceAccount ? { serviceAccount } : {}),
};

export const registrarPerfilComercialBodegaV1 = onCall(
  options,
  async (request) => ejecutarRegistrarPerfilComercialBodegaV1(request),
);
