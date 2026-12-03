# Inventario read-only de identidades runtime — producción — 2026-12-03

**Proyecto:** `micafe-pos` (`us-central1`). **Tipo:** inventario puntual de Cloud Functions v2, Cloud Scheduler e IAM de proyecto. No se cambió IAM, no se desplegaron Functions y no se retiró ningún rol.

## Resultado actual

- 131 Functions v2 están `ACTIVE`.
- 16 Functions del codebase `saas-legal` usan `saas-legal-runtime@micafe-pos.iam.gserviceaccount.com`.
- **115 Functions** siguen usando `882525811433-compute@developer.gserviceaccount.com`; esa cuenta mantiene el binding directo de proyecto `roles/editor`.
- Los seis jobs de Cloud Scheduler enumerados abajo configuran OIDC con la cuenta Compute predeterminada.
- La política directa de proyecto asigna también `roles/editor` a `882525811433@cloudservices.gserviceaccount.com` y `micafe-pos@appspot.gserviceaccount.com`. Su uso fuera de las Functions/jobs no se atribuye en esta consulta.

El número 117 del inventario del 2026-11-27 es un snapshot histórico: desde entonces el total observado creció a 131 y 16 funciones del codebase legal migraron a identidad dedicada. No significa que el problema haya desaparecido: 115 Functions y seis jobs continúan en la identidad predeterminada con `roles/editor`.

## Functions por codebase

| Codebase | Total | Compute predeterminada | Identidad dedicada |
|---|---:|---:|---:|
| `saas-auth` | 65 | 65 | 0 |
| `saas-bodega` | 23 | 23 | 0 |
| `saas-bodega-membership` | 1 | 1 | 0 |
| `saas-bodega-operations` | 8 | 8 | 0 |
| `saas-bootstrap` | 1 | 1 | 0 |
| `saas-commercial` | 2 | 2 | 0 |
| `saas-legal` | 16 | 0 | 16 |
| `saas-operational-activation` | 1 | 1 | 0 |
| `saas-operational-auth` | 1 | 1 | 0 |
| `saas-operational-onboarding` | 1 | 1 | 0 |
| `saas-operator-summary` | 1 | 1 | 0 |
| `saas-platform-context` | 1 | 1 | 0 |
| `saas-platform-credential-recovery` | 3 | 3 | 0 |
| `saas-platform-resources` | 2 | 2 | 0 |
| `saas-platform-tenant-access` | 2 | 2 | 0 |
| `saas-tenant-configuration` | 1 | 1 | 0 |
| `saas-tenant-credential-recovery` | 1 | 1 | 0 |
| `saas-tenant-profile` | 1 | 1 | 0 |
| **Total** | **131** | **115** | **16** |

## Scheduler jobs con la identidad predeterminada

`firebase-schedule-reconciliarAuditoriaPlataformaSaas-us-central1`, `firebase-schedule-reconciliarClaimsOperadoresSaas-us-central1`, `firebase-schedule-reconciliarVentasPendientesOperativas-us-central1`, `firebase-schedule-reconciliarVencimientosComercialesSaas-us-central1`, `firebase-schedule-expirarSoportesSaas-us-central1` y `firebase-schedule-reconciliarAgendaPedidosBodegaV1-us-central1`.

## Límites y siguiente paso

Este inventario no cubre VMs, otros consumidores de las tres cuentas `Editor`, bindings heredados/de recurso, todos los servicios Cloud Run ni las dependencias efectivas de cada handler. El preflight anterior encontró Compute Engine, Cloud Asset Inventory y Policy Simulator no habilitados; esta consulta no los habilitó. Por ello **no es seguro quitar `roles/editor`**.

ADR-SAAS-105 acepta migración gradual por codebase y autoriza el corte productivo documentado para `saas-legal`; no autoriza cambiar los otros codebases ni retirar el binding compartido. Siguiente trabajo seguro: inventariar estáticamente cada codebase y cada job, construir roles candidatos, completar pruebas y preflight por codebase en staging y solicitar el gate operativo correspondiente antes de cada corte productivo. Mantener el binding común hasta que no haya consumidores.

## Comandos usados

```powershell
gcloud functions list --v2 --regions=us-central1 --project=micafe-pos --format='json(name,state,serviceConfig.serviceAccountEmail,labels)'
gcloud scheduler jobs list --location=us-central1 --project=micafe-pos --format=json
gcloud projects get-iam-policy micafe-pos --format='json(bindings)'
```

