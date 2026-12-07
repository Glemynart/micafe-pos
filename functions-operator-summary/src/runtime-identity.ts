const STAGING_PROJECT_ID = "micafe-pos-staging";
const STAGING_SERVICE_ACCOUNT = "saas-operator-summary-runtime@micafe-pos-staging.iam.gserviceaccount.com";

/** Selects the staging-only runtime; local discovery needs no real identity. */
export function obtenerCuentaRuntimeOperatorSummary(projectId: string | undefined): string | undefined {
  if (!projectId || projectId.startsWith("demo-")) return undefined;
  if (projectId === STAGING_PROJECT_ID) return STAGING_SERVICE_ACCOUNT;
  throw new Error("OPERATOR_SUMMARY_RUNTIME_PROJECT_UNSUPPORTED");
}
