export function controlPlazosOperableEnEntorno(projectId: string | undefined, useEmulators: boolean): boolean {
  return projectId === "micafe-pos-staging"
    || (useEmulators && projectId?.startsWith("demo-") === true);
}
