# Preflight legal de producción — 2026-12-03 (instantánea inicial, antes del merge #714)

**Tipo:** consulta de solo lectura. No se modificaron App Hosting, Functions, Rules, datos, IAM, Storage ni configuración.

## Identidad del entorno

- Proyecto Firebase/GCP: `micafe-pos`.
- `main` consultado: `18f9888b4ecc7eb4e35e7099970fa8b7467fdb0a`.
- Backend App Hosting: `micafe-pos`, región `us-central1`.
- No hay commits nuevos en `main` después del corte legal de #708 al momento de la consulta.

## App Hosting y documentos

- Rollout consultado: `rollout-2026-12-02-005`, `SUCCEEDED`.
- Build: `build-2026-12-02-006`, `READY`, fuente exacta `18f9888b4ecc7eb4e35e7099970fa8b7467fdb0a`.
- GET `https://pos.dusema.com/terminos`: HTTP 200; muestra v0.17 como `Borrador · no exigible`. No presenta el control de aceptación.

## Cloud Functions

La consulta `firebase functions:list --project micafe-pos` encontró activas, entre las Functions legales consultadas:

- `aceptarDocumentosLegalesTenant`, código `f8fe2c7a72eaf763790eab2d5944f668f04801c7`.
- `consultarEstadoLegalTenant`, mismo código.

No aparecen en producción las Functions de control de exigibilidad y proyección server-only incorporadas por #708, ni las cinco Functions de captura/verificación del anexo de #709.

## Firestore Rules

- Release: `projects/micafe-pos/releases/cloud.firestore`.
- Ruleset activo: `projects/micafe-pos/rulesets/23b49a84-6282-4df1-9c97-60513697c5d7`.
- Última actualización: `2026-11-25T23:35:48.074157Z`.
- SHA-256 normalizado del ruleset productivo: `9e0e320647998323e997d172a80200bf8f7f14871700dbbc6ce6d4391d6bc948`.
- SHA-256 normalizado de `main@18f9888:firestore.rules`: `defef015161c93edeb1dc25eb497fbab09a8198cadbff37a08f8ac6f9c610b3c`.
- Los hashes no coinciden. El ruleset activo no incluye `tenantLegalOperable` ni rutas `saas_legal_*`; mantiene denegación general por defecto.

## Dictamen operativo

La página pública está en el frontend productivo, pero Functions y Rules no implementan el mismo corte. La denegación general por defecto no reemplaza el control server-side tenant-scoped aprobado por ADR-SAAS-115. Diana no puede aceptar aquí un bundle publicado con el enforcement completo.

No se hizo despliegue productivo ni se leyó contenido de expedientes o datos de negocio. Para un futuro release se requiere primero cerrar documentos aptos y la ficha real verificada; después, preflight/compatibilidad de SHA, IAM y Rules, despliegue coordinado de Functions y Rules y App Hosting, y smoke productivo autorizado. La aceptación debe realizarla Diana desde su propia sesión.

## Revalidación posterior al merge #714 — 2026-12-03

- `main` avanzó a `2b6c24acffb45813d3c5960efe90744a00d7d4cb`. App Hosting ahora asigna 100% del tráfico a `build-2026-12-03-001`, rollout `rollout-2026-12-03-001`, `SUCCEEDED`, desde ese SHA. El merge #714 produjo solo este rollout de App Hosting; no desplegó Functions ni Rules. Evidencia: [rollout de #714](ROLLOUT-PRODUCCION-LEGAL-PR714-2026-12-03.md).
- `firestore.rules` no cambió entre `18f9888` y `2b6c24`; sigue activo el ruleset `23b49a84-6282-4df1-9c97-60513697c5d7`, cuyo hash `9e0e320647998323e997d172a80200bf8f7f14871700dbbc6ce6d4391d6bc948` no coincide con el hash versionado `defef015161c93edeb1dc25eb497fbab09a8198cadbff37a08f8ac6f9c610b3c`; el archivo `firestore.rules` no cambió entre ambos commits de main.
- El inventario read-only posterior a #714 no encontró en producción las cinco Functions del anexo de #709 ni `verificarContactoExportacionTenant` de #714. El control de exigibilidad server-only de #708 también continúa sin desplegarse según la consulta de Functions de la instantánea inicial.
- GET público de solo lectura al 2026-12-03: `/terminos`, `/privacidad`, `/privacidad/solicitudes` y `/anexo-tratamiento` responden HTTP 200. Las tres páginas documentales muestran v0.17 `Borrador · no exigible`; la ruta de solicitudes indica que el canal está temporalmente no disponible y pide no ingresar datos personales.
- Esta revalidación no leyó datos privados ni modificó producción. El estado productivo sigue siendo una versión mezclada: frontend actualizado, Functions y Rules no coordinadas. El merge de #709 activaría otro rollout de App Hosting, por lo que continúa **NO APROBADO PARA MERGE** bajo la autorización limitada a staging sintético.
