# Inventario IAM de runtimes de producción — lectura de 2026-12-06

**Proyecto:** `micafe-pos` (`882525811433`).  
**Tipo:** consultas read-only a Cloud Functions, Cloud Scheduler, IAM y Cloud Asset Inventory, más un cambio aditivo a la configuración de auditoría del proyecto.
**No se cambiaron roles, cuentas de servicio, Functions ni jobs.** Se habilitó `DATA_READ` de `iam.googleapis.com` para que futuros eventos de credenciales de cuentas de servicio sean observables. Se verificó que la auditoría existente de Firestore (`datastore.googleapis.com`, `DATA_READ` y `DATA_WRITE`) permaneciera activa. No se generó ningún token ni se modificaron bindings IAM.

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

## Mapa estático inicial de dependencias

`node scripts/legal/runtime-import-map.mjs` recorre los imports relativos desde
el entrypoint de cada codebase y busca SDK/servicios en los módulos alcanzables.
El resultado es una **sobreaproximación estática**, no evidencia de llamadas
ejecutadas, permisos necesarios ni recomendación de grants. Varias rutas
comparten módulos de `functions/src`, por lo que el hallazgo de un SDK exige
seguir la llamada desde cada endpoint y probarla en Emulator/staging antes de
conceder IAM.

| Codebase | Módulos alcanzables | SDK/servicios detectados en el grafo |
| --- | ---: | --- |
| `saas-auth` | 124 | Firestore, Auth, Scheduler, parámetros Secret Manager |
| `saas-dusema-binding` | 10 | Firestore |
| `saas-dusema-platform` | 10 | Firestore, parámetros Secret Manager |
| `saas-platform-context` | 7 | Firestore |
| `saas-operator-summary` | 37 | Firestore |
| `saas-platform-resources` | 38 | Firestore |
| `saas-commercial` | 38 | Firestore, Auth |
| `saas-tenant-configuration` | 28 | Firestore, Auth |
| `saas-operational-auth` | 14 | Firestore, Auth, parámetros Secret Manager |
| `saas-bootstrap` | 64 | Firestore, Auth, parámetros Secret Manager |
| `saas-operational-activation` | 13 | Firestore, Auth, parámetros Secret Manager |
| `saas-bodega` | 48 | Firestore, Auth, FCM, Scheduler |
| `saas-platform-tenant-access` | 29 | Firestore, Auth, parámetros Secret Manager |
| `saas-platform-credential-recovery` | 15 | Firestore, Auth, parámetros Secret Manager |
| `saas-operational-onboarding` | 26 | Firestore, Auth, parámetros Secret Manager |
| `saas-bodega-operations` | 46 | Firestore, Auth |
| `saas-platform-financial-account-provisioning` | 10 | Firestore |
| `saas-tenant-credential-recovery` | 25 | Firestore, Auth, parámetros Secret Manager |
| `saas-bodega-membership` | 29 | Firestore, Auth |
| `saas-tenant-profile` | 35 | Firestore, Auth |
| `saas-legal` | 36 | Firestore, Auth, parámetros Secret Manager |

El barrido no encontró una importación alcanzable del Admin SDK de Storage,
Pub/Sub ni de otro cliente `@google-cloud`; debe verificarse el código de cada
endpoint y cualquier uso dinámico antes de descartar esas dependencias. Las
seis tareas de Scheduler ya observadas siguen usando OIDC de Compute predeterminada.

Este mapa sirve para priorizar la matriz manual; **la matriz de permisos por
operación, permisos efectivos y resultados de staging sigue abierta**.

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
suplantar otra cuenta. Una consulta válida previa a la habilitación de auditoría
no encontró eventos `GenerateAccessToken` en los últimos 30 días, pero la
política no tenía `DATA_READ` de `iam.googleapis.com`; por ello el resultado es
inconcluso y no demuestra que no se generaran tokens. El 2026-12-06 se añadió
ese `DATA_READ` y se verificó la política activa junto con la conservación de
las dos categorías de auditoría de Firestore. No se generó un token sintético
en producción para probar el registro. La observación de eventos IAM futuros
queda pendiente de una ventana normal de actividad; registrar eventos mejora
la trazabilidad y no bloquea la suplantación.

## Evaluación efectiva con Policy Troubleshooter

El 2026-12-06 se habilitó `policytroubleshooter.googleapis.com` en
`micafe-pos` para cerrar la evaluación read-only; no se cambiaron bindings ni
políticas. Las consultas al servicio de cuentas de `saas-legal-runtime`
devolvieron:

| Principal y permiso comprobado | Resultado | Explicación |
| --- | --- | --- |
| Compute predeterminada → `iam.serviceAccounts.actAs` | `CAN_ACCESS` | `roles/editor` a nivel de proyecto incluye `actAs` |
| Compute predeterminada → `iam.serviceAccounts.getAccessToken` | `CANNOT_ACCESS` | No se encontró grant directo/efectivo para generar un token de la identidad legal |
| Compute predeterminada → `run.services.create` en el proyecto | `CAN_ACCESS` | La cuenta puede crear servicios Cloud Run bajo el Editor vigente |
| Compute predeterminada → `run.services.update` sobre `tramitarreclamoprivacidadsaas` | `CAN_ACCESS` | La cuenta puede actualizar ese servicio Cloud Run existente |

Esto confirma capacidad efectiva de adjuntar `saas-legal-runtime` a recursos que
la identidad Compute pueda administrar, no prueba que se haya adjuntado o
usado. La denegación de `getAccessToken` no neutraliza `actAs`: la identidad
compartida conserva una ruta de suplantación indirecta por servicios. El
codebase legal sí usa su runtime dedicado, pero **la separación no constituye
una frontera fuerte mientras siga vigente este permiso efectivo**. Se requiere
analizar una restricción específica de `actAs` o acelerar la migración y retiro
de Editor; cualquier cambio se debe probar por etapas y no se aplica en este
corte.

## Límites del preflight

- Policy Troubleshooter quedó habilitado en el proyecto para estas consultas; solo se evaluaron los cuatro permisos y recursos enumerados arriba. No se ejecutó Policy Simulator ni una matriz por cada workload/recurso.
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
