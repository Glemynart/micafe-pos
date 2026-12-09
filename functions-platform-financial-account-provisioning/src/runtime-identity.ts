const STAGING_PROJECT_ID = "micafe-pos-staging";
const STAGING_SERVICE_ACCOUNT = "saas-platform-financial-account-runtime@micafe-pos-staging.iam.gserviceaccount.com";

/** Emulator discovery has no cloud identity; only the reviewed staging target is allowlisted. */
export function obtenerCuentaRuntimeFinancialAccountProvisioning(projectId: string | undefined): string | undefined {
  if (!projectId || projectId.startsWith("demo-")) return undefined;
  if (projectId === STAGING_PROJECT_ID) return STAGING_SERVICE_ACCOUNT;
  throw new Error("PLATFORM_FINANCIAL_ACCOUNT_RUNTIME_PROJECT_UNSUPPORTED");
}
