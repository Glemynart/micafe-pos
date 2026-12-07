# Matriz IAM — `saas-tenant-profile` — 2026-12-07

**Goal:** `G-SAAS-02 → M2 → E2.2`
**ADR:** ADR-SAAS-105, identidades de runtime separadas por codebase.
**Alcance de este cambio:** implementación local, pruebas sintéticas y preflight read-only. No crea identidades ni roles, no despliega y no modifica producción.

## Codebase seleccionado

- `firebase.json` declara `saas-tenant-profile`, fuente `functions-tenant-profile`.
- El codebase descubre exactamente una callable Gen2: `registrarPerfilComercialBodegaV1`, región `us-central1`, sin Secrets.
- Se selecciona como el siguiente piloto porque es una sola operación acotada al perfil Bodega y solo necesita Firestore para su resultado autoritativo. No altera ventas, créditos, inventario, Scheduler ni Storage.
- Su runtime productivo seguirá sin cambios. El código de este PR solo reconoce `micafe-pos-staging`; `micafe-pos` y cualquier proyecto concreto no aprobado fallan cerrado.

## Preflight read-only de staging

Consultas ejecutadas el 2026-12-06 (hora Colombia), con el proyecto indicado explícitamente:

| Comprobación | Resultado |
| --- | --- |
| `micafe-pos-staging`, Functions v2/us-central1 | 146 funciones; una `registrarPerfilComercialBodegaV1` activa |
| Runtime actual de esa callable | `192423427245-compute@developer.gserviceaccount.com` |
| Última actualización observada | `2026-12-01T02:52:07Z` |
| Identidad propuesta | `saas-tenant-profile-runtime@micafe-pos-staging.iam.gserviceaccount.com`, aún no existía al capturar el preflight |
| Rol propuesto | `saasTenantProfileRuntime`, aún no existía al capturar el preflight |
| Auditoría Firestore | `DATA_READ` y `DATA_WRITE` habilitados; cero `exemptedMembers` |

Este preflight no creó recursos ni alteró bindings, auditoría o tráfico.

## Operaciones y permisos justificados

| Camino | Operaciones observadas en el código | Permisos necesarios |
| --- | --- | --- |
| Validar empresa y membresía activa | Lecturas de `empresas/{empresaId}` y `membresias/{empresaId_uid}` | `datastore.entities.get` |
| Leer perfil canónico | Lecturas de `configuraciones/{empresaId}` y `empresas/{empresaId}` | `datastore.entities.get` |
| Reintentar comando idempotente | Lecturas de `configuracion_comandos/{id}` y `configuracion_command_ids/{id}` | `datastore.entities.get` |
| Bloqueo por emisión fiscal | Consulta limitada sobre `ventas` cuando cambia identidad fiscal | `datastore.entities.list` |
| Guardar cambios y evidencia | Transacción que crea comando, ID de comando, auditoría y evento, y actualiza configuración | `datastore.entities.create`, `datastore.entities.update` |
| Sincronizar nombre comercial | Actualización condicional de `empresas/{empresaId}` | `datastore.entities.update` |
| Inicializar cliente Firestore | Acceso a la base de datos | `datastore.databases.get` |

El helper compartido también intenta `getAuth().getUser(uid)`, pero captura cualquier error y no utiliza el resultado. La autorización del handler se decide con empresa y membresía de Firestore. El rol no incluye `firebaseauth.users.get`; el smoke en staging deberá confirmar el flujo con ese permiso ausente. El PR no cambia el helper compartido ni la frontera de autorización.

## Rol candidato y límites

`iam/saas-tenant-profile-runtime-role.yaml` contiene únicamente:

- `datastore.databases.get`
- `datastore.entities.get`
- `datastore.entities.list`
- `datastore.entities.create`
- `datastore.entities.update`

No contiene `datastore.entities.delete`, permisos de Auth, Storage, Scheduler, Cloud Run, IAM, Secrets ni despliegue. Firestore IAM se asigna al proyecto y no sustituye las verificaciones tenant-aware de la callable. `roles/editor` de Compute se mantiene durante la transición para rollback.

## Resultado post-merge del piloto en staging

Después del merge de PR #734, el piloto se completó en `micafe-pos-staging`:

1. La relectura confirmó `DATA_READ`/`DATA_WRITE` sin exenciones.
2. Se creó la cuenta runtime sin claves administradas por usuario.
3. Se asignó `saasTenantProfileRuntime` únicamente a esa cuenta; el rol contiene los cinco permisos de Firestore indicados.
4. Se desplegó solo `functions:saas-tenant-profile` desde el SHA integrado.
5. La callable quedó `READY` con 100 % de tráfico en una nueva revisión. El smoke autenticado sintético verificó escritura, replay idempotente y restauración de los campos comerciales; la identidad Auth/membresía temporales se eliminaron. El acceso sin autenticación devolvió `401`.
6. La auditoría registró las lecturas y escrituras bajo la identidad dedicada sin denegaciones en la ventana comprobada. Los detalles y límites están en [postflight de staging](POSTFLIGHT-IAM-SAAS-TENANT-PROFILE-STAGING-2026-12-06.md).

El runtime productivo requiere un PR separado que agregue la identidad exacta de `micafe-pos`, seguido de preflight y despliegue limitados al mismo codebase. Rules, Storage, otros codebases, Scheduler, service agents y retiro de `roles/editor` siguen fuera de esa operación.

## Validación local reproducible

- `npm.cmd --prefix functions-tenant-profile run build`: PASS.
- `npm.cmd --prefix functions-tenant-profile test`: 18 PASS, 0 FAIL. La prueba Emulator se ejecutó aparte porque esta primera invocación no tenía un emulador activo.
- `firebase.cmd --project demo-tenant-profile emulators:exec --only firestore "npm.cmd --prefix functions-tenant-profile run test:emulator"`: 1 PASS, 0 FAIL; el caso sintético verificó transacción, auditoría/evento, conservación de estado DEMO y replay idempotente.
- `npm.cmd audit --prefix functions-tenant-profile`: 0 vulnerabilidades después de actualizar dependencias transitivas dentro de los rangos permitidos por el lockfile. No se cambiaron dependencias directas.

La evidencia del piloto se refiere a `main@a13a5c20e60e61ee306a8a0d98b0ad6a6b7430fc` y a la revisión de staging indicada en el postflight. La matriz no certifica producción ni autoriza retirar el binding compartido `roles/editor`.

## Fuentes de permisos

- [Permisos IAM de Firestore](https://docs.cloud.google.com/iam/docs/roles-permissions/firestore).
- [`getUser` del Admin SDK de Firebase](https://firebase.google.com/docs/auth/admin/manage-users#get_a_user).
