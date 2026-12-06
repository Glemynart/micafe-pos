const STAGING_PROJECT_ID = "micafe-pos-staging";
const STAGING_SERVICE_ACCOUNT = "saas-platform-context-runtime@micafe-pos-staging.iam.gserviceaccount.com";

/** Selects the staging pilot runtime; other concrete projects fail closed. */
export function obtenerCuentaRuntimePlatformContext(projectId: string | undefined): string | undefined {
  if (!projectId || projectId.startsWith("demo-")) return undefined;
  if (projectId === STAGING_PROJECT_ID) return STAGING_SERVICE_ACCOUNT;
  throw new Error("PLATFORM_CONTEXT_RUNTIME_PROJECT_UNSUPPORTED");
}
