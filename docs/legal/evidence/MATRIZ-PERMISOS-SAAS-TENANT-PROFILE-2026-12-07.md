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
| Identidad propuesta | `saas-tenant-profile-runtime@micafe-pos-staging.iam.gserviceaccount.com`, no existe |
| Rol propuesto | `saasTenantProfileRuntime`, no existe |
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

## Secuencia posterior al merge

1. Repetir el preflight contra `micafe-pos-staging` y comprobar que `DATA_READ`/`DATA_WRITE` siguen activas sin exenciones.
2. Crear la cuenta runtime y el rol definidos en esta matriz, sin claves administradas por usuario.
3. Vincular el rol únicamente a la identidad dedicada.
4. Desplegar solo `functions:saas-tenant-profile` en staging desde el SHA integrado.
5. Confirmar identidad, revisión `READY`, 100 % de tráfico, respuesta autenticada sintética, negativos por rol/tenant y ausencia de errores de autorización.
6. Si un permiso necesario no está en la matriz, detener el piloto; no ampliar el rol automáticamente.

Producción, Rules, Storage, otros codebases, Scheduler, service agents y retiro de `roles/editor` quedan fuera de este PR. La siguiente migración a producción requiere preflight, autorización operativa y rollback propios.

## Validación local reproducible

- `npm.cmd --prefix functions-tenant-profile run build`: PASS.
- `npm.cmd --prefix functions-tenant-profile test`: 18 PASS, 0 FAIL. La prueba Emulator se ejecutó aparte porque esta primera invocación no tenía un emulador activo.
- `firebase.cmd --project demo-tenant-profile emulators:exec --only firestore "npm.cmd --prefix functions-tenant-profile run test:emulator"`: 1 PASS, 0 FAIL; el caso sintético verificó transacción, auditoría/evento, conservación de estado DEMO y replay idempotente.
- `npm.cmd audit --prefix functions-tenant-profile`: 0 vulnerabilidades después de actualizar dependencias transitivas dentro de los rangos permitidos por el lockfile. No se cambiaron dependencias directas.

El piloto en staging aún no se ha ejecutado y no se considera probado hasta completar la secuencia posterior al merge.

## Fuentes de permisos

- [Permisos IAM de Firestore](https://docs.cloud.google.com/iam/docs/roles-permissions/firestore).
- [`getUser` del Admin SDK de Firebase](https://firebase.google.com/docs/auth/admin/manage-users#get_a_user).
