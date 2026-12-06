import { getApps, initializeApp } from "firebase-admin/app";
import { crearConsultarContextoPlataforma } from "../../functions/src/platform/context-callable";
import { obtenerCuentaRuntimePlatformContext } from "./runtime-identity";

if (!getApps().length) initializeApp();

const serviceAccount = obtenerCuentaRuntimePlatformContext(process.env.GCLOUD_PROJECT);

export const consultarContextoPlataforma = crearConsultarContextoPlataforma(serviceAccount);
