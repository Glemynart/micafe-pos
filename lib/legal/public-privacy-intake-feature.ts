/** Public intake is fail-closed until its backend and operational controls are ready. */
export function isPublicPrivacyIntakeEnabled(
  value = process.env.DUSEMA_PUBLIC_PRIVACY_INTAKE_ENABLED,
): boolean {
  return value === "1";
}
