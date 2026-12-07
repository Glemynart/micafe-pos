const STAGING_PROJECT_ID = "micafe-pos-staging";
const STAGING_SERVICE_ACCOUNT = "saas-tenant-profile-runtime@micafe-pos-staging.iam.gserviceaccount.com";

/** Emulator discovery needs no cloud identity; only the approved staging project is enabled. */
export function obtenerCuentaRuntimeTenantProfile(projectId: string | undefined): string | undefined {
  if (!projectId || projectId.startsWith("demo-")) return undefined;
  if (projectId === STAGING_PROJECT_ID) return STAGING_SERVICE_ACCOUNT;
  throw new Error("TENANT_PROFILE_RUNTIME_PROJECT_UNSUPPORTED");
}
