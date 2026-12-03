const STAGING_PROJECT_ID = "micafe-pos-staging";
const STAGING_SERVICE_ACCOUNT = "saas-legal-runtime@micafe-pos-staging.iam.gserviceaccount.com";
const PRODUCTION_PROJECT_ID = "micafe-pos";
const PRODUCTION_SERVICE_ACCOUNT = "saas-legal-runtime@micafe-pos.iam.gserviceaccount.com";

/** Uses the reviewed per-project legal runtime; unknown projects keep the previous default. */
export function obtenerCuentaRuntimeLegal(projectId: string | undefined): string {
  if (projectId === STAGING_PROJECT_ID) return STAGING_SERVICE_ACCOUNT;
  if (projectId === PRODUCTION_PROJECT_ID) return PRODUCTION_SERVICE_ACCOUNT;
  return "default";
}
