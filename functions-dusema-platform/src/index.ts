// ADR-SAAS-082: frontera exclusiva de discovery para la consulta Dusema read-only.
import { getApps, initializeApp } from "firebase-admin/app";

if (!getApps().length) initializeApp();

export { consultarTenantDusemaSaas } from "../../functions/src/platform/dusema-query-callable";
