const STAGING_PROJECT_ID = "micafe-pos-staging";
const STAGING_SERVICE_ACCOUNT = "saas-tenant-recovery-runtime@micafe-pos-staging.iam.gserviceaccount.com";

/** Emulator discovery has no cloud identity; only the reviewed staging target is allowlisted. */
export function obtenerCuentaRuntimeTenantCredentialRecovery(
  projectId: string | undefined,
  isEmulator = process.env.FUNCTIONS_EMULATOR === "true",
): string | undefined {
  if (!projectId || isEmulator) return undefined;
  if (projectId === STAGING_PROJECT_ID) return STAGING_SERVICE_ACCOUNT;
  throw new Error("TENANT_CREDENTIAL_RECOVERY_RUNTIME_PROJECT_UNSUPPORTED");
}
