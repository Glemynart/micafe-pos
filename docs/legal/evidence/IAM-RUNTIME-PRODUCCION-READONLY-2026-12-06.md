# Inventario IAM de runtimes de producción — lectura de 2026-12-06

**Proyecto:** `micafe-pos` (`882525811433`).  
**Tipo:** consultas read-only a Cloud Functions, Cloud Scheduler, IAM y Cloud Asset Inventory.  
**No se cambiaron roles, cuentas de servicio, Functions ni jobs.**

## Inventario de consumidores observados

`gcloud functions list --v2 --project=micafe-pos --regions=us-central1`
devolvió 131 Functions: 16 con
`saas-legal-runtime@micafe-pos.iam.gserviceaccount.com` y 115 con la cuenta
Compute predeterminada
`882525811433-compute@developer.gserviceaccount.com`. La lista de Cloud
Scheduler en `us-central1` devolvió seis jobs; los seis contienen un token OIDC
de la cuenta Compute predeterminada.

Las 21 codebases declaradas en `firebase.json` se compararon con la etiqueta
`firebase-functions-codebase` de cada Function productiva:

| Codebase | Functions activas | Runtime observado |
| --- | ---: | --- |
| `saas-auth` | 65 | Compute predeterminada |
| `saas-dusema-binding` | 0 | Sin Functions desplegadas |
| `saas-dusema-platform` | 0 | Sin Functions desplegadas |
| `saas-platform-context` | 1 | Compute predeterminada |
| `saas-operator-summary` | 1 | Compute predeterminada |
| `saas-platform-resources` | 2 | Compute predeterminada |
| `saas-commercial` | 2 | Compute predeterminada |
| `saas-tenant-configuration` | 1 | Compute predeterminada |
| `saas-operational-auth` | 1 | Compute predeterminada |
| `saas-bootstrap` | 1 | Compute predeterminada |
| `saas-operational-activation` | 1 | Compute predeterminada |
| `saas-bodega` | 23 | Compute predeterminada |
| `saas-platform-tenant-access` | 2 | Compute predeterminada |
| `saas-platform-credential-recovery` | 3 | Compute predeterminada |
| `saas-operational-onboarding` | 1 | Compute predeterminada |
| `saas-bodega-operations` | 8 | Compute predeterminada |
| `saas-platform-financial-account-provisioning` | 0 | Sin Functions desplegadas |
| `saas-tenant-credential-recovery` | 1 | Compute predeterminada |
| `saas-bodega-membership` | 1 | Compute predeterminada |
| `saas-tenant-profile` | 1 | Compute predeterminada |
| `saas-legal` | 16 | `saas-legal-runtime` |

Los conteos suman 131: 115 compartidas y 16 dedicadas. Un inventario dirigido
de Cloud Asset encontró 132 servicios Cloud Run —las 131 Functions y el
servicio adicional `micafe-pos` de App Hosting—, tres buckets y ninguna
instancia `compute.googleapis.com/Instance`. Este resultado está limitado a
esos tipos de activo; no certifica la inexistencia de consumidores en todos los
tipos de recursos o políticas heredadas.

La política IAM directa del proyecto mantiene `roles/editor` para:

- `882525811433-compute@developer.gserviceaccount.com`;
- `882525811433@cloudservices.gserviceaccount.com`;
- `micafe-pos@appspot.gserviceaccount.com`.

La cuenta humana `segucor0526@gmail.com` aparece como `roles/owner`. Los roles
de agentes administrados por Google no se atribuyen a workloads de la app ni se
cambiarán en este plan.

## Permisos de suplantación y generación de token

Cloud Asset Inventory, limitado a `projects/micafe-pos`, encontró que
`iam.serviceAccounts.actAs` forma parte de `roles/editor` y `roles/owner`. Por
ello la cuenta Compute que conserva Editor puede adjuntar identidades de
servicio a recursos que tenga permiso de administrar; esto es una capacidad de
control plane que amplía el impacto posible de una intrusión de workload, pero
no demuestra un uso ni un acceso cruzado ocurrido.

La búsqueda de `iam.serviceAccounts.getAccessToken` encontró:

- un binding directo `roles/iam.serviceAccountTokenCreator` de la cuenta Compute
  sobre esa misma cuenta;
- el mismo self-binding para `firebase-adminsdk-fbsvc`;
- bindings de agentes de servicio de Google en la política del proyecto.

La búsqueda en el alcance del proyecto no devolvió un principal humano con
Token Creator ni un grant cruzado entre las dos cuentas anteriores. Esto no
prueba que no existan políticas heredadas desde organización/carpeta u otros
mecanismos, y un self-binding no se debe describir como permiso humano para
suplantar otra cuenta. No se afirma ausencia de eventos `GenerateAccessToken`:
no se obtuvo una consulta válida de esos logs en este corte.

## Límites del preflight

- Policy Troubleshooter continúa deshabilitado; no se habilitó.
- Este inventario cubre Functions v2, Scheduler y las políticas encontradas en
  el proyecto. No cierra por sí solo todos los tipos de workloads, políticas
  heredadas, permisos efectivos o dependencias de ejecución.
- La identidad `saas-legal-runtime` ya está en uso por 16 Functions; la
  migración del codebase legal no acredita que los demás codebases puedan correr
  con esos permisos.
- Sigue faltando una matriz de operaciones/permisos para cada codebase, revisar
  cada uno en staging y comprobar rollback antes de su corte productivo.

## Decisión operativa

No quitar `roles/editor` ni los self-bindings durante este corte. El retiro de
Editor antes de migrar las 115 Functions y seis jobs podría interrumpir
operaciones del POS. La mitigación segura es inventariar consumidores,
desplegar identidades separadas por codebase en etapas, observar errores de
autorización y retirar el rol compartido solo cuando ningún workload lo use y
la evaluación efectiva no muestre dependencias. Se conservan los roles de
service agents.

## Comandos de referencia

```powershell
gcloud functions list --v2 --project=micafe-pos --regions=us-central1 --format=json
gcloud scheduler jobs list --project=micafe-pos --location=us-central1 --format=json
gcloud projects get-iam-policy micafe-pos --format=json
gcloud asset search-all-iam-policies --project=micafe-pos --billing-project=micafe-pos --scope=projects/micafe-pos --query='policy.role.permissions:iam.serviceAccounts.actAs' --format=json
gcloud asset search-all-iam-policies --project=micafe-pos --billing-project=micafe-pos --scope=projects/micafe-pos --query='policy.role.permissions:iam.serviceAccounts.getAccessToken' --format=json
gcloud iam service-accounts get-iam-policy 882525811433-compute@developer.gserviceaccount.com --project=micafe-pos --format=json
```
