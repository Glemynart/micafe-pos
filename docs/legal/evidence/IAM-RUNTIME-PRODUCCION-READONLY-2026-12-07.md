# Inventario IAM de runtimes — producción — lectura 2026-12-07 UTC

**Proyecto:** `micafe-pos` (`882525811433`).
**Corte:** consultas read-only ejecutadas el 2026-12-07 UTC / 2026-12-06 hora Colombia. No se modificaron Functions, IAM, Scheduler ni auditoría.

## Functions Gen2 en `us-central1`

`gcloud functions list --v2 --project=micafe-pos --regions=us-central1 --format=json` devolvió 133 Functions activas:

| Identidad runtime | Functions |
| --- | ---: |
| `882525811433-compute@developer.gserviceaccount.com` | 114 |
| `saas-legal-runtime@micafe-pos.iam.gserviceaccount.com` | 18 |
| `saas-platform-context-runtime@micafe-pos.iam.gserviceaccount.com` | 1 |
| **Total** | **133** |

Los 19 runtimes dedicados corresponden a `saas-legal` (18) y `saas-platform-context` (1). Las otras 114 Functions —incluido `saas-operator-summary`— continúan usando Compute.

## Cloud Scheduler e IAM del proyecto

- Cloud Scheduler en `us-central1`: seis jobs habilitados; los seis usan OIDC de `882525811433-compute@developer.gserviceaccount.com`.
- La política IAM directa todavía vincula `roles/editor` a Compute y a dos cuentas de servicio administradas por Google/Firebase. No se cambiaron bindings.
- Los seis jobs y las 114 Functions continúan como consumidores de Compute que deben migrarse o descartarse con evidencia antes de retirar el rol. La identidad Compute aún tiene capacidad `iam.serviceAccounts.actAs` por su binding Editor.

## Auditoría de Firestore

Una lectura de `get-iam-policy` confirmó `DATA_READ` y `DATA_WRITE` para `datastore.googleapis.com`, con cero `exemptedMembers`, tanto en producción como en staging. El conteo filtró explícitamente valores nulos; no se interpretó `null` como un miembro.

## Límites

El listado de Functions y Scheduler está acotado a `us-central1` y a los proyectos indicados. Esta evidencia no enumera políticas heredadas de organización/carpeta ni todos los tipos de recursos de Cloud Asset Inventory. No sustituye la matriz de operaciones, Policy Simulator, ni un inventario completo de consumidores antes de retirar `roles/editor`.
