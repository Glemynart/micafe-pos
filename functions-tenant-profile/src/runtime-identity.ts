const PROJECT_SERVICE_ACCOUNTS: ReadonlyMap<string, string> = new Map([
  ["micafe-pos-staging", "saas-tenant-profile-runtime@micafe-pos-staging.iam.gserviceaccount.com"],
  ["micafe-pos", "saas-tenant-profile-runtime@micafe-pos.iam.gserviceaccount.com"],
]);

/** Emulator discovery needs no cloud identity; cloud deployments are allowlisted per project. */
export function obtenerCuentaRuntimeTenantProfile(projectId: string | undefined): string | undefined {
  if (!projectId || projectId.startsWith("demo-")) return undefined;
  const serviceAccount = PROJECT_SERVICE_ACCOUNTS.get(projectId);
  if (serviceAccount) return serviceAccount;
  throw new Error("TENANT_PROFILE_RUNTIME_PROJECT_UNSUPPORTED");
}
