const STAGING_PROJECT_ID = "micafe-pos-staging";
const STAGING_SERVICE_ACCOUNT = "saas-operational-auth-runtime@micafe-pos-staging.iam.gserviceaccount.com";

/** Emulator discovery has no cloud identity; only the reviewed staging target is allowlisted. */
export function obtenerCuentaRuntimeOperationalAuth(
  projectId: string | undefined,
  isEmulator = process.env.FUNCTIONS_EMULATOR === "true",
): string | undefined {
  if (!projectId || isEmulator) return undefined;
  if (projectId === STAGING_PROJECT_ID) return STAGING_SERVICE_ACCOUNT;
  throw new Error("OPERATIONAL_AUTH_RUNTIME_PROJECT_UNSUPPORTED");
}
