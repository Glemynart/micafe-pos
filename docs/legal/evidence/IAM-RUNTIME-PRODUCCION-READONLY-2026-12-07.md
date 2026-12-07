# Inventario IAM de consumidores — producción — 2026-12-07

**Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`.
**Proyecto:** `micafe-pos` (`882525811433`).
**Naturaleza:** consultas read-only y simulación fallida; no se cambiaron IAM,
Functions, Scheduler, Rules, Storage, APIs ni datos de negocio. La única
operación de Policy Simulator creó intentos de replay; no produjo un resultado
de impacto.

## Resumen ejecutivo

- Hay 133 Functions Gen2 en `us-central1`. 113 usan la cuenta Compute
  predeterminada como identidad de runtime; 20 ya usan tres identidades
  dedicadas: `saas-legal` (18), `saas-platform-context` (1) y
  `saas-tenant-profile` (1). `saas-tenant-configuration` aún usa Compute en
  producción; su piloto verificado fue solo en staging.
- Las 133 Functions también tienen configurada la cuenta Compute como identidad
  de build. El servicio Cloud Run `micafe-pos` de Firebase App Hosting usa
  `firebase-app-hosting-compute`; no apareció una cuenta de build en la única
  anotación de servicio App Hosting.
- Seis jobs de Cloud Scheduler usan OIDC de Compute. Además, Compute tiene seis
  bindings `roles/run.invoker` a nivel de servicio y dos bindings de
  `roles/secretmanager.secretAccessor` sobre secretos concretos.
- `roles/editor` está ligado directamente a Compute y a otros dos miembros:
  la cuenta de servicios de Google y la cuenta predeterminada de App Engine.
  No se modificó ninguno.
- La cuenta `firebase-adminsdk-fbsvc` conserva dos claves administradas por
  usuario, creadas el 2026-06-09 y 2026-06-22, sin vencimiento programado. No se
  recuperó ni mostró material de clave. El repositorio no contiene una
  referencia directa al correo de esa cuenta ni un archivo
  `serviceAccountKey.json`; eso no permite descartar consumidores externos.
- La auditoría Data Access de Firestore muestra `DATA_READ` y `DATA_WRITE`, sin
  miembros exentos, tanto en producción como en staging. Esto acredita la
  configuración leída, no que todos los eventos hayan sido ingeridos o
  revisados.
- Policy Simulator ejecutó el replay con el nombre completo correcto, pero
  devolvió un error de tipos de recursos no admitidos para 24.151 permisos
  eliminados. No se puede concluir que retirar `roles/editor` sea seguro.

## Inventario de Functions y build

La consulta `gcloud functions list --v2 --project=micafe-pos` devolvió 133
Functions en `us-central1`:

| Codebase | Runtime Compute | Runtime dedicado |
| --- | ---: | ---: |
| `saas-auth` | 65 | 0 |
| `saas-bodega` | 23 | 0 |
| `saas-bodega-membership` | 1 | 0 |
| `saas-bodega-operations` | 8 | 0 |
| `saas-bootstrap` | 1 | 0 |
| `saas-commercial` | 2 | 0 |
| `saas-legal` | 0 | 18 |
| `saas-operational-activation` | 1 | 0 |
| `saas-operational-auth` | 1 | 0 |
| `saas-operational-onboarding` | 1 | 0 |
| `saas-operator-summary` | 1 | 0 |
| `saas-platform-context` | 0 | 1 |
| `saas-platform-credential-recovery` | 3 | 0 |
| `saas-platform-resources` | 2 | 0 |
| `saas-platform-tenant-access` | 2 | 0 |
| `saas-tenant-configuration` | 1 | 0 |
| `saas-tenant-credential-recovery` | 1 | 0 |
| `saas-tenant-profile` | 0 | 1 |
| **Total** | **113** | **20** |

La API de Functions informó a Compute como `buildConfig.serviceAccount` en las
133 Functions. En los 133 servicios de Functions, Cloud Run también reportó
Compute como `run.googleapis.com/build-service-account`. Esto se debe tratar
como una dependencia distinta del runtime: toda matriz y migración debe cubrir
por separado permisos de ejecución y de build/despliegue. El `gcloud builds
list` consultado no devolvió builds visibles; no se usa ese resultado vacío
para contradecir la configuración explícita de las Functions.

Cloud Run devolvió 134 servicios en la región consultada: 133 administrados por
Cloud Functions y uno administrado por Firebase App Hosting. Este último usa
`firebase-app-hosting-compute` como runtime. No se encontró una app de App
Engine; `gcloud app describe` respondió que no existe una aplicación y Cloud
Asset Inventory no devolvió assets de App Engine en el ámbito consultado.

## Cloud Scheduler y permisos de invocación

Los seis jobs habilitados observados en `us-central1` usan OIDC de Compute. Sus
destinos y frecuencias son:

| Job/Function | Frecuencia | Identidad OIDC |
| --- | --- | --- |
| `reconciliarAgendaPedidosBodegaV1` | cada 5 min | Compute |
| `reconciliarAuditoriaPlataformaSaas` | cada 5 min | Compute |
| `reconciliarClaimsOperadoresSaas` | cada 10 min | Compute |
| `reconciliarVentasPendientesOperativas` | cada 5 min | Compute |
| `reconciliarVencimientosComercialesSaas` | cada 15 min | Compute |
| `expirarSoportesSaas` | cada 5 min | Compute |

Cloud Asset Inventory encontró seis bindings `roles/run.invoker` para Compute,
uno por cada servicio de destino, además del binding del proyecto. La identidad
OIDC de Scheduler debe inventariarse y migrarse como caller; cambiar solamente
las identidades runtime de las Functions dejaría esos jobs sin su autorización
actual. La asignación de una identidad separada para Scheduler necesita quedar
resuelta en la matriz/plan antes del corte.

## IAM directo observado

`gcloud projects get-iam-policy micafe-pos` y Cloud Asset Inventory muestran
`roles/editor` en el proyecto para estos tres miembros:

| Miembro | Clasificación | Hallazgo |
| --- | --- | --- |
| `882525811433-compute@developer.gserviceaccount.com` | Cuenta Compute predeterminada | Runtime y build de 113/133 Functions; build de las 133; caller OIDC de 6 jobs. |
| `882525811433@cloudservices.gserviceaccount.com` | Identidad administrada por Google | También tiene `roles/compute.instanceGroupManagerServiceAgent`; no cambiar roles de service agents como parte de esta migración. |
| `micafe-pos@appspot.gserviceaccount.com` | Cuenta predeterminada App Engine | Sin aplicación App Engine visible y sin servicios Cloud Run que la usen; no se ha probado que ningún consumidor externo/histórico dependa de ella. |

Cloud Asset Inventory encontró además para Compute:

- seis `roles/run.invoker` en servicios de Cloud Run de destino de Scheduler;
- `roles/secretmanager.secretAccessor` en `EMAIL_INVITATION_TOKEN_PEPPER` y
  `OPERATIONAL_PIN_PEPPER`.

Las Functions que declaran esos secretos están en `saas-auth`, `saas-bootstrap`,
`saas-operational-activation`, `saas-operational-auth`,
`saas-operational-onboarding`, `saas-platform-credential-recovery`,
`saas-platform-tenant-access` y `saas-tenant-credential-recovery`. La cuenta
Compute sigue siendo el runtime de esas Functions; los secretos están ligados
a Functions específicas en su configuración. La identidad dedicada de
`saas-legal` tiene su propio secreto de entrada pública y no depende de estos
dos bindings.

## Cuentas de servicio y claves

`gcloud iam service-accounts list` devolvió siete cuentas de servicio del
proyecto. `keys list --managed-by=user` encontró:

| Cuenta | Claves de usuario |
| --- | ---: |
| Compute predeterminada | 0 |
| App Engine predeterminada | 0 |
| Firebase Admin SDK | 2 |
| Runtime `saas-tenant-profile` | 0 |
| Runtime `saas-legal` | 0 |
| Runtime Firebase App Hosting | 0 |
| Runtime `saas-platform-context` | 0 |

Las dos claves de Firebase Admin SDK no tienen vencimiento programado. Antes de
rotarlas o revocarlas hay que determinar quién las usa; no se obtuvo evidencia
que permita identificar aplicaciones o consumidores fuera del repositorio. No
se accedió a los valores privados de las claves. La política directa del
proyecto también asigna a esa cuenta `roles/firebaseauth.admin` y
`roles/storage.admin`, por lo que es prioritario identificar esos consumidores
antes de cualquier revocación.

## Policy Simulator

Se preparó una copia temporal de la política actual que quitaba únicamente a
Compute del binding de proyecto `roles/editor`; el archivo se eliminó después.
No se ejecutó `set-iam-policy` ni otra mutación de IAM.

1. Un intento usó el número del proyecto en vez de su ID en el nombre
   completo; respondió `permission denied` / `resource does not exist in
   hierarchy` (replay `9c48cb53-bcba-43a7-beb1-49165bffc9d3`).
2. El intento con el recurso abreviado `projects/micafe-pos` falló con error
   interno (replay `ee195c09-e2e5-4302-a6cb-e23a7c47b98f`).
3. El intento con el nombre completo documentado
   `//cloudresourcemanager.googleapis.com/projects/micafe-pos` terminó con
   código de comando 0, pero devolvió un único resultado resumen, error `code
   12`: “Simulator does not yet support all resource types for 24151 removed
   permissions.” No produjo un diff de accesos por principal/recurso; la
   simulación global es **incompleta**.

El binding `roles/editor` se mantiene. El resultado no equivale a cero
impactos; antes de plantear su retiro hace falta migrar y comprobar consumidores
por codebase/build/Scheduler y usar evidencia de staging por etapa. Google
documenta que el replay puede reportar errores por tipos no admitidos; su
resultado cubre hasta 1.000 entradas de acceso en los 90 días anteriores y no
demuestra ausencia de dependencias no registradas. Véase [simular cambios
IAM](https://docs.cloud.google.com/policy-intelligence/docs/simulate-iam-policies) y
[replay-recent-access](https://docs.cloud.google.com/sdk/gcloud/reference/iam/simulator/replay-recent-access).

## Auditoría de acceso a datos de Firestore

Una lectura de las políticas de proyecto el 2026-12-07 confirma en ambos
proyectos:

| Proyecto | DATA_READ (`datastore.googleapis.com`) | DATA_WRITE | Exenciones |
| --- | --- | --- | ---: |
| `micafe-pos` producción | Sí | Sí | 0 |
| `micafe-pos-staging` | Sí | Sí | 0 |

Esto verifica la configuración consultada; no certifica por sí solo que cada
registro de auditoría se retenga, se ingiera sin retraso o se revise. No se
cambiaron esas políticas.

## Alcance y límites de la lectura

- Cloud Asset Inventory devolvió 1.781 assets de los tipos que reconoce en el
  proyecto, incluidos 133 Functions, 134 servicios Cloud Run, 6 jobs Scheduler,
  57 builds/59 rollouts de App Hosting, 3 buckets de Cloud Storage, 34 backups
  de Firestore y 7 assets de cuentas de servicio. La consulta fue por proyecto;
  no incluye otras organizaciones/proyectos.
- `gcloud projects get-ancestors` mostró solo el proyecto; no se obtuvo una
  organización o carpeta padre visible. Por ello, no se declara que no existan
  políticas heredadas fuera del ámbito accesible.
- En los tipos consultados no aparecieron VM de Compute Engine, clústeres GKE ni
  aplicación/servicios de App Engine. Cloud Asset Inventory cubre tipos de
  assets compatibles y no prueba ausencia de workloads no indexados o de
  consumidores externos. Véanse [búsqueda de recursos](https://docs.cloud.google.com/asset-inventory/docs/search-resources) y [búsqueda de políticas IAM](https://docs.cloud.google.com/sdk/gcloud/reference/asset/search-all-iam-policies).
- Una búsqueda exacta en los archivos del repositorio no encontró el correo de
  Firebase Admin SDK ni `serviceAccountKey.json`; no se inspeccionaron equipos,
  CI externos ni aplicaciones de terceros.

## Siguientes pasos y decisión

1. Tratar el replay global como incompleto por tipos de recursos no admitidos;
   identificar qué permisos/recursos pueden simularse por etapas y conservar
   cobertura complementaria por logs, pruebas y Policy Analyzer.
2. Completar la matriz por codebase para permisos de runtime **y** build, con
   operaciones de Firestore/Auth/Secret Manager/Cloud APIs y evidencia staging.
3. Definir un caller OIDC dedicado para los seis jobs Scheduler y sus bindings
   `run.invoker`; no reutilizar una identidad runtime por conveniencia.
4. Determinar el consumidor de las dos claves Firebase Admin SDK y documentar
   rotación/retirada reversible antes de cualquier revocación.
5. Evaluar por separado el rol Editor de App Engine default y el de la identidad
   administrada por Google; esta autorización/migración solo trata el Compute
   compartido de ADR-SAAS-105 y no cambia service agents.
6. Solo después del inventario, simulación, matriz, staging y rollback, preparar
   una autorización operativa aparte para la migración productiva por codebase.

**Conclusión:** el inventario actualiza el conteo obsoleto 114→113 runtime
Compute, pero descubre también 133 usos de Compute como build, seis callers de
Scheduler, permisos específicos y dos claves de otra cuenta. El replay global
no puede certificar el cambio por tipos no admitidos. El proyecto aún no está
listo para retirar `roles/editor`; no se hizo ningún cambio productivo.
