import { getApps, initializeApp } from "firebase-admin/app";
import { crearObtenerResumenOperadorSaas } from "../../functions/src/platform/operator-summary-callable";
import { obtenerCuentaRuntimeOperatorSummary } from "./runtime-identity";

if (!getApps().length) initializeApp();

const serviceAccount = obtenerCuentaRuntimeOperatorSummary(process.env.GCLOUD_PROJECT);

export const obtenerResumenOperadorSaas = crearObtenerResumenOperadorSaas(serviceAccount);
