# Matriz IAM — `saas-tenant-configuration` — staging

**Goal / Milestone / Epic:** `G-SAAS-02 → M2 → E2.2`
**Decisión:** ADR-SAAS-105, alternativa C, migración gradual por codebase.
**Alcance:** implementación y piloto en `micafe-pos-staging`; no incluye producción ni retirar `roles/editor`.

## Superficie

- Codebase: `saas-tenant-configuration`.
- Endpoint: `obtenerConfiguracionEmpresa`, callable `us-central1`, Node.js 22.
- No declara Secrets ni hace escrituras.
- `runtime-identity.ts` permite solo `micafe-pos-staging`; Emulator y `demo-*` no reciben identidad. Producción y proyectos desconocidos fallan cerrados hasta un corte separado.
- Cuenta de staging prevista: `saas-tenant-config-runtime@micafe-pos-staging.iam.gserviceaccount.com`.
- Rol personalizado previsto: [`saasTenantConfigurationRuntime`](../../../iam/saas-tenant-configuration-runtime-role.yaml), con `datastore.entities.get` y `firebaseauth.users.get`.

## Preflight read-only de staging

Consultas ejecutadas el 2026-12-06 (hora Colombia), en `micafe-pos-staging`
(`192423427245`), sin cambios de recursos:

| Comprobación | Resultado |
| --- | --- |
| Revisión Cloud Run activa | `obtenerconfiguracionempresa-00002-pib`, `Ready=True` |
| Identidad runtime actual | `192423427245-compute@developer.gserviceaccount.com` |
| Cuenta candidata | `saas-tenant-config-runtime@micafe-pos-staging.iam.gserviceaccount.com`, aún no existe |
| Rol candidato | `projects/micafe-pos-staging/roles/saasTenantConfigurationRuntime`, aún no existe |
| Auditoría Firestore | `DATA_READ` y `DATA_WRITE` activos para `datastore.googleapis.com`; sin exenciones |
| Permisos testables | `datastore.entities.get` y `firebaseauth.users.get` disponibles, ambos `SUPPORTED` |
| Rollback runtime actual | La política IAM incluye la cuenta Compute predeterminada en `roles/editor` |
| Proyecto/identidad de consulta | `micafe-pos-staging`; credencial local del operador del proyecto |

## Revalidación previa a escritura — 2026-12-07

Después del merge de #738 (`a763ac58c771c4863bb8513817d2836c4b68ea8b`), se
repitieron consultas read-only en `micafe-pos-staging` (`192423427245`) antes
de crear recursos:

| Comprobación | Resultado |
| --- | --- |
| Function | `obtenerConfiguracionEmpresa` continúa `ACTIVE` con Compute predeterminada |
| Cuenta runtime corregida | `saas-tenant-config-runtime@micafe-pos-staging.iam.gserviceaccount.com`, no existe |
| Rol personalizado | `projects/micafe-pos-staging/roles/saasTenantConfigurationRuntime`, no existe |
| Binding | No se agregó ninguno; el runtime Compute conserva `roles/editor` para rollback |
| Firestore Data Access | `DATA_READ` y `DATA_WRITE` activos, cero miembros exentos |
| Permisos custom role | IAM `queryTestablePermissions` devolvió ambos permisos como testables, etapa `GA`; la respuesta omite `customRolesSupportLevel`, cuyo valor por defecto documentado es `SUPPORTED` |
| Autoridad operativa | El operador activo tiene `roles/owner` en staging; la lista de Firebase muestra el proyecto esperado |

La creación inicial con el ID largo
`saas-tenant-configuration-runtime` fue rechazada por longitud antes de crear
un recurso (`INVALID_ARGUMENT`). Se acortó a `saas-tenant-config-runtime`;
no se generaron llaves, no se creó el rol, no hubo cambios IAM y no se desplegó.

No se intentó enumerar llaves porque la cuenta candidata aún no existe. La
consulta paginada de permisos testables devolvió ambos permisos como
disponibles y `SUPPORTED` en el proyecto. La cuenta y rol candidatos no existen,
por lo que no hay claves ni bindings nuevos que auditar. La identidad Compute
continúa vinculada con `roles/editor`, requerido para el rollback del piloto.

## Justificación por código

El handler llama `exigirTenantActivo`, `leerConfiguracionEmpresa` y, solo si la configuración solicita `reports`, `resolverModulosInicialesDelPlan`. Las lecturas son `DocumentReference.get()` sobre estas rutas:

- `empresas/{empresaId}` y `membresias/{empresaId_uid}` para validar tenant y membresía.
- `saas_legal_release_controls/{empresaId}` y `empresas/{empresaId}/aceptacionesLegales/{aceptacionId}` para exigir una aceptación legal vigente.
- `suscripciones/{empresaId}`, `suscripciones/{empresaId}/relaciones/_vigente`, la relación contractual referenciada y, en el camino legacy, `planes/{planId}/versiones/{planVersion}` para validar el contrato actual.
- `saas_legal_tenant_annexes/{empresaId}`, `saas_export_contact_authorities/{empresaId}` y `saas_export_contact_designations/{empresaId}` para reconstruir el snapshot vigente del anexo.
- `configuraciones/{empresaId}` para devolver configuración.
- Con el módulo `reports`, `suscripciones/{empresaId}/concesionesCapacidad/{concesionId}` y su subdocumento `revocaciones/adr-saas-095`, además de `empresas/{empresaId}`.

El recorrido no usa queries, `collectionGroup`, `list`, transacciones, batch writes ni escritura. La matriz de permisos SaaS establece `datastore.entities.get` para una lectura puntual; no se concede `datastore.entities.list`, permisos de escritura ni `datastore.databases.get` para transacciones.

`validarMembresiaActiva` también llama `getAuth().getUser(uid)`. Aunque descarta la respuesta y captura el error, la llamada forma parte del camino ejecutado; por eso se incluye `firebaseauth.users.get`, que permite consultar un usuario pero no crear, actualizar ni eliminar usuarios. La autorización del tenant sigue dependiendo de la membresía Firestore validada. No se conceden permisos de administración de Auth.

## Gate de despliegue pendiente

Antes de crear la cuenta o binding, este PR debe integrarse y el preflight de staging debe confirmar:

1. Solo el codebase de tenant configuration cambiará runtime.
2. La identidad no tiene claves administradas por usuario.
3. IAM `list-testable-permissions` confirma que ambos permisos aparecen disponibles y `SUPPORTED`; el rol personalizado contiene exclusivamente `datastore.entities.get` y `firebaseauth.users.get`.
4. El binding de proyecto apunta solo a la nueva identidad; Compute conserva `roles/editor` para rollback.
5. Firestore Data Access conserva `DATA_READ`/`DATA_WRITE`, sin exenciones.

Tras el despliegue, verificar revisión `Ready`, identidad runtime, callable con usuario sintético autorizado, rechazo sin autenticación, aislamiento frente a tenant ajeno, ausencia de permisos denegados en Audit Logs y que la configuración devuelta mantenga la proyección de módulos vigente. No usar la cuenta real de Diana ni mutar su tenant.

## Rollback y límites

El rollback consiste en volver a desplegar el codebase con la identidad Compute previa mientras `roles/editor` siga vinculado. No retirar el rol de Compute ni eliminar la nueva cuenta/binding sin buscar primero sus consumidores. Este piloto no cambia Rules, Storage, Functions de otros codebases, proyectos productivos, datos de negocio ni aceptación legal. Un smoke staging no prueba separación IAM por tenant: esa frontera sigue dependiendo del handler, las Rules y sus pruebas.

## Fuentes

- [Firebase Functions v2 `HttpsOptions.serviceAccount`](https://firebase.google.com/docs/reference/functions/2nd-gen/node/firebase-functions.https.httpsoptions#httpshttpsoptionsserviceaccount): configura la cuenta con la que ejecuta la Function.
- [Permisos IAM de Firestore](https://docs.cloud.google.com/iam/docs/roles-permissions/firestore).
- [`getUser` del Admin SDK de Firebase](https://firebase.google.com/docs/auth/admin/manage-users#get_a_user).
- [IAM `queryTestablePermissions`](https://docs.cloud.google.com/iam/docs/reference/rest/v1/permissions/queryTestablePermissions): el nivel de compatibilidad omitido tiene el valor por defecto `SUPPORTED`.
- [Compatibilidad de permisos con roles personalizados](https://docs.cloud.google.com/iam/docs/custom-roles-permissions-support): `datastore.entities.get` y `firebaseauth.users.get` figuran `SUPPORTED`; confirmar disponibilidad testable en el proyecto en el preflight antes de crear el rol.

## Resultado del gate post-despliegue

El preflight se completó en `micafe-pos-staging`: la callable usa el runtime dedicado, los permisos coinciden con esta matriz, el smoke autenticado sintético pasó y la limpieza quedó verificada. No hubo cambios en producción, Rules ni Storage. El detalle del postflight, auditoría y límites está en [evidencia de cierre del piloto](POSTFLIGHT-IAM-SAAS-TENANT-CONFIGURATION-STAGING-2026-12-07.md).
