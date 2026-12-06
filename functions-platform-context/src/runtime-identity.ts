const STAGING_PROJECT_ID = "micafe-pos-staging";
const STAGING_SERVICE_ACCOUNT = "saas-platform-context-runtime@micafe-pos-staging.iam.gserviceaccount.com";
const PRODUCTION_PROJECT_ID = "micafe-pos";
const PRODUCTION_SERVICE_ACCOUNT = "saas-platform-context-runtime@micafe-pos.iam.gserviceaccount.com";

/** Selects an approved per-project runtime; unknown concrete projects fail closed. */
export function obtenerCuentaRuntimePlatformContext(projectId: string | undefined): string | undefined {
  if (!projectId || projectId.startsWith("demo-")) return undefined;
  if (projectId === STAGING_PROJECT_ID) return STAGING_SERVICE_ACCOUNT;
  if (projectId === PRODUCTION_PROJECT_ID) return PRODUCTION_SERVICE_ACCOUNT;
  throw new Error("PLATFORM_CONTEXT_RUNTIME_PROJECT_UNSUPPORTED");
}
