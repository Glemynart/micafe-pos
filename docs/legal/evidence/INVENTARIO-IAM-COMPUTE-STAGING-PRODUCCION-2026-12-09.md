# Inventario IAM de la cuenta Compute predeterminada — 2026-12-09

## Alcance y método

- **Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`, ADR-SAAS-105 alternativa C.
- **Proyectos:** staging `micafe-pos-staging` (`192423427245`) y producción `micafe-pos` (`882525811433`).
- **Fecha:** 2026-12-09, America/Bogota. Las llamadas de Cloud Logging usan timestamps UTC.
- **Método:** lecturas metadata-only con `gcloud functions list --v2`, `gcloud run services/jobs list` en `us-central1`, `gcloud scheduler jobs list`, `gcloud projects get-iam-policy` y consulta de permisos del rol Editor. No se leyeron secretos ni documentos de tenants; producción solo se consultó.
- **Fuera de alcance:** cambios a IAM o APIs de producción, retiro de roles, despliegues productivos, Rules, Storage y acciones de negocio.

## Functions por codebase e identidad

`runtime Compute` cuenta funciones cuyo `serviceConfig.serviceAccountEmail` es la cuenta predeterminada. `build Compute` cuenta funciones cuyo `buildConfig.serviceAccount` es esa cuenta. Los valores son observaciones de configuración remota, no inferencias a partir del código local.

| Codebase | Producción: Functions / runtime Compute | Staging: Functions / runtime Compute | Build Compute: producción / staging |
|---|---:|---:|---:|
| `saas-auth` | 65 / 65 | 73 / 73 | 65 / 73 |
| `saas-bodega` | 23 / 23 | 26 / 26 | 23 / 26 |
| `saas-bodega-membership` | 1 / 1 | 1 / 1 | 1 / 1 |
| `saas-bodega-operations` | 8 / 8 | 8 / 8 | 8 / 8 |
| `saas-bootstrap` | 1 / 1 | 1 / 1 | 1 / 1 |
| `saas-commercial` | 2 / 2 | 2 / 2 | 2 / 2 |
| `saas-dusema-binding` | 0 / 0 | 1 / 1 | 0 / 1 |
| `saas-dusema-platform` | 0 / 0 | 1 / 0 | 0 / 1 |
| `saas-legal` | 18 / 0 | 18 / 0 | 18 / 18 |
| `saas-operational-activation` | 1 / 1 | 1 / 1 | 1 / 1 |
| `saas-operational-auth` | 1 / 1 | 1 / 0 | 1 / 1 |
| `saas-operational-onboarding` | 1 / 1 | 1 / 1 | 1 / 1 |
| `saas-operator-summary` | 1 / 1 | 1 / 0 | 1 / 1 |
| `saas-platform-context` | 1 / 0 | 1 / 0 | 1 / 1 |
| `saas-platform-credential-recovery` | 3 / 3 | 3 / 3 | 3 / 3 |
| `saas-platform-financial-account-provisioning` | 0 / 0 | 1 / 0 | 0 / 1 |
| `saas-platform-resources` | 2 / 2 | 2 / 0 | 2 / 2 |
| `saas-platform-tenant-access` | 2 / 2 | 2 / 0 | 2 / 2 |
| `saas-tenant-configuration` | 1 / 1 | 1 / 0 | 1 / 1 |
| `saas-tenant-credential-recovery` | 1 / 1 | 1 / 0 | 1 / 1 |
| `saas-tenant-profile` | 1 / 0 | 1 / 0 | 1 / 1 |
| **Total** | **133 / 113** | **147 / 117** | **133 / 147** |

El postflight de #764 movió `restablecerCredencialOperativa` al runtime dedicado solo en staging; una enumeración metadata-only posterior confirma 147 Functions, 117 runtime Compute y 147 build Compute en staging. Así, 20 runtime Functions productivas y 30 de staging ya usan identidades dedicadas. Sin embargo, **todas** las Functions siguen declarando la cuenta Compute como identidad de build. Las identidades runtime dedicadas no completan por sí solas la migración de build.

## Otros consumidores observados

- Hay seis Scheduler habilitados en cada proyecto y todos usan la cuenta Compute del mismo proyecto como identidad OIDC. En producción son `reconciliarAuditoriaPlataformaSaas`, `reconciliarClaimsOperadoresSaas`, `reconciliarVentasPendientesOperativas`, `reconciliarVencimientosComercialesSaas`, `expirarSoportesSaas` y `reconciliarAgendaPedidosBodegaV1`.
- En `us-central1`, Cloud Run expone 148 servicios en staging y 134 en producción: 147/133 gestionados por Cloud Functions y un servicio App Hosting por proyecto. App Hosting usa `firebase-app-hosting-compute@<project>.iam.gserviceaccount.com`, no la cuenta Compute predeterminada. Este conteo no certifica servicios de otras regiones.
- No hay Cloud Run Jobs listados en `us-central1` en ninguno de los dos proyectos.
- En producción, `gcloud compute instances list` no devolvió instancias. En staging, Compute Engine API está deshabilitada; no se habilitó para este inventario. Kubernetes Engine API está deshabilitada en ambos proyectos y no se habilitó. Por ello no se declara completa la búsqueda de posibles recursos GCE/GKE residuales en staging.
- No se habilitaron APIs para intentar completar inventario. La falta de consultas a GCE/GKE se mantiene como una limitación, no como evidencia de que existan recursos.

## IAM efectivo y riesgo residual

- El principal Compute recibe `roles/editor` directamente en staging y producción. En staging tiene además `roles/eventarc.eventReceiver` y `roles/run.invoker`; producción no mostró esos dos bindings directos.
- No se observó un binding directo de proyecto `roles/iam.serviceAccountTokenCreator` para Compute en ninguno de los dos proyectos. El rol `roles/editor` sí incluye `iam.serviceAccounts.actAs`; por tanto, la facultad efectiva de asociar identidades no se considera cerrada.
- `roles/editor` se mantiene como ruta de rollback y porque aún existen usuarios de runtime, build y Scheduler. **No quitarlo** hasta migrar y probar cada tipo de consumidor, completar el inventario y ejecutar simulaciones válidas para los recursos compatibles.
- La lectura de producción no cambió permisos ni recursos.

## Policy Simulator y paso siguiente

La simulación registrada el 2026-12-07 para el proyecto productivo marcó `UNSUPPORTED_RESOURCE` para una parte sustancial de los permisos del rol. Google documenta que Policy Simulator no admite todos los tipos de recursos y que enumera permisos sin cobertura como errores; un resultado con esos errores no prueba que quitar `roles/editor` sea seguro. Fuente: [Policy Simulator: recursos no soportados](https://docs.cloud.google.com/policy-intelligence/docs/iam-simulator-overview).

El siguiente corte debe separar explícitamente: (1) identidad runtime por codebase, (2) identidad de build de Cloud Functions, y (3) OIDC de cada Scheduler. Mantener las identidades y permisos actuales hasta que cada flujo tenga matriz mínima, prueba y rollback verificado. Para configurar una identidad de build propia, evaluar por separado los permisos de Cloud Build y los service agents; Google advierte que cambiar el service account de build sin asignar previamente los permisos requeridos puede romper los despliegues. Fuente: [Build process de Cloud Run functions](https://docs.cloud.google.com/functions/docs/building).

## Dictamen

El inventario confirma la reducción parcial de identidades runtime, pero no permite retirar `roles/editor`. Persisten consumidores de Compute en producción y staging, incluida la identidad de build de cada Function y seis Scheduler por proyecto. Esta evidencia no declara completado el inventario de todos los tipos de workloads ni la migración global de mínimo privilegio.
