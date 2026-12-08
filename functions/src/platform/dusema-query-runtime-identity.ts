const STAGING_PROJECT_ID = "micafe-pos-staging";
const STAGING_SERVICE_ACCOUNT = "saas-dusema-platform-runtime@micafe-pos-staging.iam.gserviceaccount.com";

/** Emulator discovery has no cloud identity; only the reviewed staging project is allowlisted. */
export function obtenerCuentaRuntimeDusemaPlatform(projectId: string | undefined): string | undefined {
  if (!projectId || projectId.startsWith("demo-")) return undefined;
  if (projectId === STAGING_PROJECT_ID) return STAGING_SERVICE_ACCOUNT;
  throw new Error("DUSEMA_PLATFORM_RUNTIME_PROJECT_UNSUPPORTED");
}
