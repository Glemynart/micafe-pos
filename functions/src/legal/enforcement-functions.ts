import { HttpsError } from "firebase-functions/v2/https";
import {
  LegalEnforcementError,
  exigirAceptacionLegalVigente as exigirAceptacionLegalVigenteCore,
  resolverExigibilidadLegalTenant as resolverExigibilidadLegalTenantCore,
} from "./enforcement";

export { LEGAL_RELEASE_CONTROL_COLLECTION } from "./enforcement";
export type { EstadoExigibilidadLegal, EstadoExigibilidadResuelto } from "./enforcement";

async function ejecutarConErroresHttps<T>(operation: () => Promise<T>): Promise<T> {
  try {
    return await operation();
  } catch (error) {
    if (error instanceof LegalEnforcementError) {
      throw new HttpsError(error.code, error.message);
    }
    throw error;
  }
}

export function resolverExigibilidadLegalTenant(
  ...args: Parameters<typeof resolverExigibilidadLegalTenantCore>
) {
  return ejecutarConErroresHttps(() => resolverExigibilidadLegalTenantCore(...args));
}

export function exigirAceptacionLegalVigente(
  ...args: Parameters<typeof exigirAceptacionLegalVigenteCore>
) {
  return ejecutarConErroresHttps(() => exigirAceptacionLegalVigenteCore(...args));
}
