import { getApps, initializeApp } from "firebase-admin/app";
import { crearConsultarAuditoriaPlataformaSaas } from "../../functions/src/platform/platform-audit-callable";
import { crearListarRecursosPlataformaSaas } from "../../functions/src/platform/platform-resources-callable";
import { obtenerCuentaRuntimePlatformResources } from "./runtime-identity";

if (!getApps().length) initializeApp();

const serviceAccount = obtenerCuentaRuntimePlatformResources(process.env.GCLOUD_PROJECT);

export const listarRecursosPlataformaSaas = crearListarRecursosPlataformaSaas(serviceAccount);
export const consultarAuditoriaPlataformaSaas = crearConsultarAuditoriaPlataformaSaas(serviceAccount);
